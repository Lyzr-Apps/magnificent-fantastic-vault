'use client'

import { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  AlertCircle,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Agent IDs from orchestrator
const CREDIT_ESTIMATION_COORDINATOR = '6942cd603cc5fbe223b00c5e'

// Types
interface CostBreakdownItem {
  component: string
  quantity: number
  unitPrice: number
  subtotal: number
}

interface ModelCost {
  model: string
  inputTokens: number
  outputTokens: number
  inputPrice: number
  outputPrice: number
  totalCost: number
}

interface CalculationResult {
  status: string
  result?: {
    architecture?: {
      pattern?: string
      components?: string[]
    }
    costs?: {
      creation?: number
      monthly?: number
      breakdown?: CostBreakdownItem[]
      models?: ModelCost[]
    }
  }
  message?: string
}

// Sample data for initial load
const SAMPLE_CALCULATION_RESULT: CalculationResult = {
  status: 'success',
  result: {
    architecture: {
      pattern: 'Single Agent with Integrations',
      components: ['Knowledge Base', 'Email Integration', 'Session Manager'],
    },
    costs: {
      creation: 1.15,
      monthly: 45.32,
      breakdown: [
        { component: 'Agents', quantity: 1, unitPrice: 1.0, subtotal: 1.0 },
        { component: 'Sessions', quantity: 5000, unitPrice: 0.0001, subtotal: 0.5 },
        { component: 'KBs', quantity: 1, unitPrice: 10.0, subtotal: 10.0 },
        { component: 'Tools', quantity: 2, unitPrice: 5.0, subtotal: 10.0 },
        { component: 'RAI', quantity: 1, unitPrice: 5.0, subtotal: 5.0 },
        { component: 'Memory', quantity: 1, unitPrice: 2.5, subtotal: 2.5 },
        { component: 'Retrievals', quantity: 15000, unitPrice: 0.001, subtotal: 15.0 },
      ],
      models: [
        {
          model: 'GPT-5 Mini',
          inputTokens: 2500,
          outputTokens: 1000,
          inputPrice: 0.001,
          outputPrice: 0.002,
          totalCost: 4.32,
        },
      ],
    },
  },
  message:
    'Architecture designed with single agent pattern for optimal efficiency',
}

// Main Calculator Component
export default function HomePage() {
  const [problemDescription, setProblemDescription] = useState('')
  const [monthlyQueries, setMonthlyQueries] = useState([5000])
  const [conversationTurns, setConversationTurns] = useState([3])
  const [modelTier, setModelTier] = useState('gpt-5-mini')
  const [isParametersOpen, setIsParametersOpen] = useState(true)
  const [isResultsOpen, setIsResultsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CalculationResult | null>(SAMPLE_CALCULATION_RESULT)
  const [showSampleData, setShowSampleData] = useState(true)

  const charCount = problemDescription.length

  const handleCalculate = async () => {
    // Validation
    if (charCount < 20) {
      setError('Please describe your app idea (minimum 20 characters)')
      return
    }

    if (charCount > 500) {
      setError('Description exceeds 500 character limit')
      return
    }

    setError(null)
    setIsLoading(true)
    setShowSampleData(false)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Calculate credits for: ${problemDescription}. Monthly queries: ${monthlyQueries[0]}, Conversation turns: ${conversationTurns[0]}, Model tier: ${modelTier}`,
          agent_id: CREDIT_ESTIMATION_COORDINATOR,
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        setResult(data.response)
        setIsResultsOpen(true)
      } else {
        setError(data.error || 'Failed to calculate credits')
      }
    } catch (err) {
      setError('Network error. Please try again.')
      console.error('API Error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownloadPDF = () => {
    // Create a simple text-based representation since we're not using a PDF library
    if (!result?.result) return

    const breakdown = result.result.costs?.breakdown || []
    const models = result.result.costs?.models || []
    const totalMonthly = result.result.costs?.monthly || 0
    const creationCost = result.result.costs?.creation || 0

    let content = 'LYZR CREDIT CALCULATOR ESTIMATE\n'
    content += '================================\n\n'

    // Architecture section
    if (result.result.architecture) {
      content += 'ARCHITECTURE\n'
      content += `Pattern: ${result.result.architecture.pattern}\n`
      if (result.result.architecture.components) {
        content += `Components: ${result.result.architecture.components.join(', ')}\n`
      }
      content += '\n'
    }

    // Cost breakdown
    content += 'COST BREAKDOWN\n'
    content += 'Component | Quantity | Unit Price | Subtotal\n'
    content += '-------------------------------------------\n'
    breakdown.forEach((item) => {
      content += `${item.component} | ${item.quantity} | $${item.unitPrice.toFixed(4)} | $${item.subtotal.toFixed(2)}\n`
    })
    content += '\n'

    // Model costs
    if (models.length > 0) {
      content += 'MODEL COSTS\n'
      content += 'Model | Input Tokens | Output Tokens | Total\n'
      content += '----------------------------------------------\n'
      models.forEach((model) => {
        content += `${model.model} | ${model.inputTokens} | ${model.outputTokens} | $${model.totalCost.toFixed(2)}\n`
      })
      content += '\n'
    }

    // Summary
    content += 'SUMMARY\n'
    content += `Creation Cost: $${creationCost.toFixed(2)}\n`
    content += `Monthly Estimate: $${totalMonthly.toFixed(2)}\n`

    // Download as text file
    const element = document.createElement('a')
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`)
    element.setAttribute('download', 'lyzr-credit-estimate.txt')
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1f36] via-[#1a1f36] to-[#0f1419] p-4 md:p-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="p-2 bg-gradient-to-br from-[#3b82f6] to-[#1e40af] rounded-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white">Lyzr Credit Calculator</h1>
        </div>
        <p className="text-gray-400 text-sm md:text-base">
          Estimate the cost of building your AI application
        </p>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Problem Input Card */}
        <Card className="border-gray-700 bg-white shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-[#1a1f36]">Describe Your App Idea</CardTitle>
            <CardDescription className="text-gray-600">
              Tell us what you want to build
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Textarea
                placeholder="Describe your app idea..."
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value.slice(0, 500))}
                className="min-h-24 border-gray-300 focus:border-[#3b82f6]"
                maxLength={500}
              />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  {charCount}/500 characters
                </span>
                {charCount < 20 && (
                  <Badge variant="outline" className="border-orange-300 bg-orange-50 text-orange-700">
                    Minimum 20 characters
                  </Badge>
                )}
                {charCount >= 20 && (
                  <Badge variant="outline" className="border-green-300 bg-green-50 text-green-700">
                    Ready to calculate
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Usage Parameters Card */}
        <Card className="border-gray-700 bg-white shadow-lg">
          <CardHeader
            className="pb-3 cursor-pointer hover:bg-gray-50 transition-colors rounded-t-lg"
            onClick={() => setIsParametersOpen(!isParametersOpen)}
          >
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-[#1a1f36]">Usage Parameters</CardTitle>
                <CardDescription className="text-gray-600">
                  Fine-tune your calculation
                </CardDescription>
              </div>
              {isParametersOpen ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </div>
          </CardHeader>

          {isParametersOpen && (
            <CardContent className="space-y-6 pt-4">
              {/* Monthly Queries Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-[#1a1f36] font-semibold">
                    Expected Monthly Queries
                  </Label>
                  <Badge variant="secondary" className="bg-[#3b82f6] text-white">
                    {monthlyQueries[0].toLocaleString()}
                  </Badge>
                </div>
                <Slider
                  min={100}
                  max={100000}
                  step={100}
                  value={monthlyQueries}
                  onValueChange={setMonthlyQueries}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>100</span>
                  <span>100,000</span>
                </div>
              </div>

              <Separator />

              {/* Conversation Turns Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-[#1a1f36] font-semibold">
                    Average Conversation Turns
                  </Label>
                  <Badge variant="secondary" className="bg-[#3b82f6] text-white">
                    {conversationTurns[0]}
                  </Badge>
                </div>
                <Slider
                  min={1}
                  max={20}
                  step={1}
                  value={conversationTurns}
                  onValueChange={setConversationTurns}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>1</span>
                  <span>20</span>
                </div>
              </div>

              <Separator />

              {/* Model Tier Dropdown */}
              <div className="space-y-2">
                <Label htmlFor="model-select" className="text-[#1a1f36] font-semibold">
                  Preferred Model Tier
                </Label>
                <Select value={modelTier} onValueChange={setModelTier}>
                  <SelectTrigger
                    id="model-select"
                    className="border-gray-300 focus:border-[#3b82f6]"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-5">GPT-5</SelectItem>
                    <SelectItem value="gpt-5-mini">GPT-5 Mini</SelectItem>
                    <SelectItem value="gpt-5-nano">GPT-5 Nano</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          )}
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6 flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Calculate Button */}
        <Button
          onClick={handleCalculate}
          disabled={isLoading || charCount < 20}
          className="w-full bg-gradient-to-r from-[#3b82f6] to-[#1e40af] hover:from-[#2563eb] hover:to-[#1e3a8a] text-white font-semibold py-6 text-base"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing Architecture...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Calculate Credits
            </>
          )}
        </Button>

        {/* Results Section */}
        {result && (
          <Card className="border-gray-700 bg-white shadow-lg overflow-hidden">
            <CardHeader
              className="pb-3 bg-gradient-to-r from-[#1a1f36] to-[#0f1419] text-white cursor-pointer hover:from-[#252d45] hover:to-[#151922] transition-all rounded-t-lg"
              onClick={() => setIsResultsOpen(!isResultsOpen)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white">Calculation Results</CardTitle>
                  <CardDescription className="text-gray-300">
                    {result.message || 'Your credit estimate'}
                  </CardDescription>
                </div>
                {isResultsOpen ? (
                  <ChevronUp className="w-5 h-5 text-white" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-white" />
                )}
              </div>
            </CardHeader>

            {isResultsOpen && result.result && (
              <CardContent className="space-y-6 pt-6">
                {/* Architecture Section */}
                {result.result.architecture && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-[#1a1f36]">Architecture</h3>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="p-4 bg-gradient-to-r from-[#3b82f6] to-[#1e40af] text-white rounded-lg">
                        <p className="text-sm text-gray-100">Pattern</p>
                        <p className="text-base font-semibold">
                          {result.result.architecture.pattern}
                        </p>
                      </div>
                      {result.result.architecture.components &&
                        result.result.architecture.components.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-sm text-gray-600">Components</p>
                            <div className="flex flex-wrap gap-2">
                              {result.result.architecture.components.map((comp, idx) => (
                                <Badge
                                  key={idx}
                                  variant="secondary"
                                  className="bg-gray-100 text-[#1a1f36]"
                                >
                                  {comp}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Cost Breakdown Table */}
                {result.result.costs?.breakdown && result.result.costs.breakdown.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-[#1a1f36]">Cost Breakdown</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b-2 border-gray-300 bg-gray-50">
                            <th className="px-4 py-2 text-left font-semibold text-[#1a1f36]">
                              Component
                            </th>
                            <th className="px-4 py-2 text-right font-semibold text-[#1a1f36]">
                              Quantity
                            </th>
                            <th className="px-4 py-2 text-right font-semibold text-[#1a1f36]">
                              Unit Price
                            </th>
                            <th className="px-4 py-2 text-right font-semibold text-[#1a1f36]">
                              Subtotal
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.result.costs.breakdown.map((item, idx) => (
                            <tr
                              key={idx}
                              className={cn(
                                'border-b border-gray-200',
                                idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                              )}
                            >
                              <td className="px-4 py-3 text-[#1a1f36]">{item.component}</td>
                              <td className="px-4 py-3 text-right text-gray-700">
                                {item.quantity.toLocaleString()}
                              </td>
                              <td className="px-4 py-3 text-right text-gray-700">
                                ${item.unitPrice.toFixed(4)}
                              </td>
                              <td className="px-4 py-3 text-right font-semibold text-[#3b82f6]">
                                ${item.subtotal.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <Separator />

                {/* Model Costs Section */}
                {result.result.costs?.models && result.result.costs.models.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-[#1a1f36]">Model Costs</h3>
                    <div className="space-y-3">
                      {result.result.costs.models.map((model, idx) => (
                        <div
                          key={idx}
                          className="p-4 border border-gray-200 rounded-lg space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-[#1a1f36]">{model.model}</h4>
                            <Badge className="bg-[#3b82f6] text-white">
                              ${model.totalCost.toFixed(2)}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-gray-600">Input Tokens</p>
                              <p className="font-semibold text-[#1a1f36]">
                                {model.inputTokens.toLocaleString()} @ ${model.inputPrice.toFixed(4)}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Output Tokens</p>
                              <p className="font-semibold text-[#1a1f36]">
                                {model.outputTokens.toLocaleString()} @ ${model.outputPrice.toFixed(4)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Total Estimate Card */}
                {result.result.costs && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-200 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Creation Cost</p>
                        <p className="text-3xl font-bold text-[#3b82f6]">
                          ${result.result.costs.creation?.toFixed(2) || '0.00'}
                        </p>
                      </div>
                      <div className="p-6 bg-gradient-to-br from-[#3b82f6] to-[#1e40af] rounded-lg shadow-lg border-2 border-[#2563eb]">
                        <p className="text-sm text-gray-100 mb-1">Monthly Estimate</p>
                        <p className="text-3xl font-bold text-white">
                          ${result.result.costs.monthly?.toFixed(2) || '0.00'}
                        </p>
                        <p className="text-xs text-gray-200 mt-2">
                          per month at {monthlyQueries[0].toLocaleString()} queries
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Export Button */}
                <Button
                  onClick={handleDownloadPDF}
                  variant="outline"
                  className="w-full border-gray-300 text-[#1a1f36] hover:bg-gray-50"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Estimate
                </Button>

                {showSampleData && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                    This is sample data to demonstrate the calculator interface. Click
                    "Calculate Credits" to get a personalized estimate from the AI agent.
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        )}
      </div>
    </div>
  )
}
