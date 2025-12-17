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
  success?: boolean
  status?: string
  response?: {
    architecture?: {
      recommended_agent_pattern?: string
      justification?: string
      pattern?: string
    }
    components?: {
      agents?: number
      knowledge_bases?: number
      tools_integrated?: number
      rai_sessions?: number
      memory_requirements?: string
    }
    cost_breakdown?: {
      fixed_creation_costs?: {
        agent_creation?: string
        knowledge_base_creation?: string
      }
      per_use_costs?: {
        per_query?: string
        per_kb_retrieval?: string
      }
      model_specific_costs?: {
        model?: string
        token_assumptions?: {
          input_tokens_per_turn?: number
          output_tokens_per_turn?: number
          conversation_turns?: number
          tokens_per_query_total?: number
        }
        pricing?: string
        calculation?: string
      }
      monthly_estimate?: {
        per_query_cost?: string
        per_kb_retrieval_cost?: string
        model_token_cost?: string
        subtotal_monthly?: string
        total_fixed_costs?: string
        first_month_total?: string
        subsequent_months_total?: string
      }
    }
    cost_optimization_recommendations?: string[]
  }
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
        // Transform the agent response to our UI format
        const agentResponse = data.response
        const transformedResult: CalculationResult = {
          success: true,
          response: agentResponse,
          message: agentResponse.architecture?.justification || 'Credit estimate calculated',
        }
        setResult(transformedResult)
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
    // Create a simple text-based representation
    if (!result?.response) return

    const agentResponse = result.response
    let content = 'LYZR CREDIT CALCULATOR ESTIMATE\n'
    content += '================================\n\n'

    // Architecture section
    if (agentResponse.architecture) {
      content += 'ARCHITECTURE\n'
      content += `Pattern: ${agentResponse.architecture.recommended_agent_pattern || agentResponse.architecture.pattern}\n`
      if (agentResponse.architecture.justification) {
        content += `Justification: ${agentResponse.architecture.justification}\n`
      }
      content += '\n'
    }

    // Components section
    if (agentResponse.components) {
      content += 'COMPONENTS\n'
      content += `Agents: ${agentResponse.components.agents}\n`
      content += `Knowledge Bases: ${agentResponse.components.knowledge_bases}\n`
      content += `Tools Integrated: ${agentResponse.components.tools_integrated}\n`
      content += `RAI Sessions: ${agentResponse.components.rai_sessions}\n`
      content += `Memory Requirements: ${agentResponse.components.memory_requirements}\n`
      content += '\n'
    }

    // Cost breakdown
    if (agentResponse.cost_breakdown) {
      content += 'COST BREAKDOWN\n'
      const cb = agentResponse.cost_breakdown

      if (cb.fixed_creation_costs) {
        content += '\nFixed Creation Costs:\n'
        if (cb.fixed_creation_costs.agent_creation) {
          content += `  Agent Creation: ${cb.fixed_creation_costs.agent_creation}\n`
        }
        if (cb.fixed_creation_costs.knowledge_base_creation) {
          content += `  Knowledge Base Creation: ${cb.fixed_creation_costs.knowledge_base_creation}\n`
        }
      }

      if (cb.per_use_costs) {
        content += '\nPer-Use Costs:\n'
        if (cb.per_use_costs.per_query) {
          content += `  Per Query: ${cb.per_use_costs.per_query}\n`
        }
        if (cb.per_use_costs.per_kb_retrieval) {
          content += `  Per KB Retrieval: ${cb.per_use_costs.per_kb_retrieval}\n`
        }
      }

      if (cb.model_specific_costs) {
        content += '\nModel-Specific Costs:\n'
        content += `  Model: ${cb.model_specific_costs.model}\n`
        if (cb.model_specific_costs.token_assumptions) {
          const ta = cb.model_specific_costs.token_assumptions
          content += `  Tokens Per Query: ${ta.tokens_per_query_total}\n`
          content += `  Input Tokens Per Turn: ${ta.input_tokens_per_turn}\n`
          content += `  Output Tokens Per Turn: ${ta.output_tokens_per_turn}\n`
        }
        if (cb.model_specific_costs.pricing) {
          content += `  Pricing: ${cb.model_specific_costs.pricing}\n`
        }
      }

      if (cb.monthly_estimate) {
        content += '\nMonthly Estimate:\n'
        const me = cb.monthly_estimate
        if (me.per_query_cost) content += `  Per Query Cost: ${me.per_query_cost}\n`
        if (me.per_kb_retrieval_cost) content += `  Per KB Retrieval Cost: ${me.per_kb_retrieval_cost}\n`
        if (me.model_token_cost) content += `  Model Token Cost: ${me.model_token_cost}\n`
        if (me.subtotal_monthly) content += `  Monthly Subtotal: ${me.subtotal_monthly}\n`
        if (me.total_fixed_costs) content += `  Total Fixed Costs: ${me.total_fixed_costs}\n`
        if (me.first_month_total) content += `  First Month Total: ${me.first_month_total}\n`
        if (me.subsequent_months_total) content += `  Subsequent Months Total: ${me.subsequent_months_total}\n`
      }
    }

    // Recommendations
    if (agentResponse.cost_optimization_recommendations && agentResponse.cost_optimization_recommendations.length > 0) {
      content += '\nCOST OPTIMIZATION RECOMMENDATIONS\n'
      agentResponse.cost_optimization_recommendations.forEach((rec, idx) => {
        content += `${idx + 1}. ${rec}\n`
      })
    }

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

            {isResultsOpen && result.response && (
              <CardContent className="space-y-6 pt-6">
                {/* Architecture Section */}
                {result.response.architecture && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-[#1a1f36]">Architecture</h3>
                    <div className="grid grid-cols-1 gap-3">
                      <div className="p-4 bg-gradient-to-r from-[#3b82f6] to-[#1e40af] text-white rounded-lg">
                        <p className="text-sm text-gray-100">Recommended Pattern</p>
                        <p className="text-base font-semibold">
                          {result.response.architecture.recommended_agent_pattern || result.response.architecture.pattern}
                        </p>
                      </div>
                      {result.response.architecture.justification && (
                        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                          <p className="text-sm text-gray-600 mb-2">Justification</p>
                          <p className="text-sm text-[#1a1f36]">
                            {result.response.architecture.justification}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Components Section */}
                {result.response.components && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-[#1a1f36]">Components</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Agents</p>
                        <p className="text-2xl font-bold text-[#3b82f6]">
                          {result.response.components.agents || 0}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Knowledge Bases</p>
                        <p className="text-2xl font-bold text-[#3b82f6]">
                          {result.response.components.knowledge_bases || 0}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">Tools</p>
                        <p className="text-2xl font-bold text-[#3b82f6]">
                          {result.response.components.tools_integrated || 0}
                        </p>
                      </div>
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-xs text-gray-600 mb-1">RAI Sessions</p>
                        <p className="text-2xl font-bold text-[#3b82f6]">
                          {result.response.components.rai_sessions || 0}
                        </p>
                      </div>
                      {result.response.components.memory_requirements && (
                        <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg col-span-2">
                          <p className="text-xs text-gray-600 mb-1">Memory</p>
                          <p className="text-xs font-semibold text-[#1a1f36]">
                            {result.response.components.memory_requirements}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Cost Breakdown Section */}
                {result.response.cost_breakdown && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-[#1a1f36]">Cost Breakdown</h3>

                    {/* Fixed Creation Costs */}
                    {result.response.cost_breakdown.fixed_creation_costs && (
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-2">
                        <h4 className="font-semibold text-[#1a1f36] text-sm">Fixed Creation Costs</h4>
                        {result.response.cost_breakdown.fixed_creation_costs.agent_creation && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Agent Creation</span>
                            <span className="font-semibold text-[#3b82f6]">
                              {result.response.cost_breakdown.fixed_creation_costs.agent_creation}
                            </span>
                          </div>
                        )}
                        {result.response.cost_breakdown.fixed_creation_costs.knowledge_base_creation && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Knowledge Base Creation</span>
                            <span className="font-semibold text-[#3b82f6]">
                              {result.response.cost_breakdown.fixed_creation_costs.knowledge_base_creation}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Per-Use Costs */}
                    {result.response.cost_breakdown.per_use_costs && (
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-2">
                        <h4 className="font-semibold text-[#1a1f36] text-sm">Per-Use Costs</h4>
                        {result.response.cost_breakdown.per_use_costs.per_query && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Per Query</span>
                            <span className="font-semibold text-[#3b82f6]">
                              {result.response.cost_breakdown.per_use_costs.per_query}
                            </span>
                          </div>
                        )}
                        {result.response.cost_breakdown.per_use_costs.per_kb_retrieval && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Per KB Retrieval</span>
                            <span className="font-semibold text-[#3b82f6]">
                              {result.response.cost_breakdown.per_use_costs.per_kb_retrieval}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Model Specific Costs */}
                    {result.response.cost_breakdown.model_specific_costs && (
                      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg space-y-3">
                        <div>
                          <h4 className="font-semibold text-[#1a1f36] text-sm mb-2">Model-Specific Costs</h4>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-600">Model</span>
                            <span className="font-semibold text-[#3b82f6]">
                              {result.response.cost_breakdown.model_specific_costs.model}
                            </span>
                          </div>
                        </div>

                        {result.response.cost_breakdown.model_specific_costs.token_assumptions && (
                          <div className="text-xs space-y-1 border-t border-gray-300 pt-2">
                            <p className="text-gray-600">Token Assumptions:</p>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-gray-600">Input Tokens/Turn:</span>
                                <p className="font-semibold text-[#1a1f36]">
                                  {result.response.cost_breakdown.model_specific_costs.token_assumptions.input_tokens_per_turn}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-600">Output Tokens/Turn:</span>
                                <p className="font-semibold text-[#1a1f36]">
                                  {result.response.cost_breakdown.model_specific_costs.token_assumptions.output_tokens_per_turn}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-600">Turns:</span>
                                <p className="font-semibold text-[#1a1f36]">
                                  {result.response.cost_breakdown.model_specific_costs.token_assumptions.conversation_turns}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-600">Total/Query:</span>
                                <p className="font-semibold text-[#1a1f36]">
                                  {result.response.cost_breakdown.model_specific_costs.token_assumptions.tokens_per_query_total}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {result.response.cost_breakdown.model_specific_costs.calculation && (
                          <div className="text-xs bg-white p-2 rounded border border-gray-300">
                            <p className="text-gray-600 mb-1">Calculation:</p>
                            <p className="text-[#1a1f36] font-mono">{result.response.cost_breakdown.model_specific_costs.calculation}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Monthly Estimate */}
                    {result.response.cost_breakdown.monthly_estimate && (
                      <div className="p-4 bg-blue-50 border-2 border-[#3b82f6] rounded-lg space-y-2">
                        <h4 className="font-semibold text-[#1a1f36] text-sm mb-3">Monthly Estimate Summary</h4>
                        <div className="space-y-2 text-sm">
                          {result.response.cost_breakdown.monthly_estimate.per_query_cost && (
                            <div className="flex justify-between">
                              <span className="text-gray-700">Per Query Cost</span>
                              <span className="font-semibold text-[#3b82f6]">
                                {result.response.cost_breakdown.monthly_estimate.per_query_cost}
                              </span>
                            </div>
                          )}
                          {result.response.cost_breakdown.monthly_estimate.per_kb_retrieval_cost && (
                            <div className="flex justify-between">
                              <span className="text-gray-700">Per KB Retrieval Cost</span>
                              <span className="font-semibold text-[#3b82f6]">
                                {result.response.cost_breakdown.monthly_estimate.per_kb_retrieval_cost}
                              </span>
                            </div>
                          )}
                          {result.response.cost_breakdown.monthly_estimate.model_token_cost && (
                            <div className="flex justify-between">
                              <span className="text-gray-700">Model Token Cost</span>
                              <span className="font-semibold text-[#3b82f6]">
                                {result.response.cost_breakdown.monthly_estimate.model_token_cost}
                              </span>
                            </div>
                          )}
                          <Separator className="my-2" />
                          {result.response.cost_breakdown.monthly_estimate.subtotal_monthly && (
                            <div className="flex justify-between">
                              <span className="text-gray-700 font-semibold">Monthly Subtotal</span>
                              <span className="font-bold text-[#3b82f6] text-base">
                                {result.response.cost_breakdown.monthly_estimate.subtotal_monthly}
                              </span>
                            </div>
                          )}
                          {result.response.cost_breakdown.monthly_estimate.total_fixed_costs && (
                            <div className="flex justify-between text-xs text-gray-600">
                              <span>Total Fixed Costs (One-time)</span>
                              <span>{result.response.cost_breakdown.monthly_estimate.total_fixed_costs}</span>
                            </div>
                          )}
                          {result.response.cost_breakdown.monthly_estimate.first_month_total && (
                            <div className="flex justify-between border-t border-blue-200 pt-2">
                              <span className="text-gray-700 font-semibold">First Month Total</span>
                              <span className="font-bold text-[#3b82f6] text-base">
                                {result.response.cost_breakdown.monthly_estimate.first_month_total}
                              </span>
                            </div>
                          )}
                          {result.response.cost_breakdown.monthly_estimate.subsequent_months_total && (
                            <div className="flex justify-between">
                              <span className="text-gray-700 font-semibold">Subsequent Months</span>
                              <span className="font-bold text-[#3b82f6] text-base">
                                {result.response.cost_breakdown.monthly_estimate.subsequent_months_total}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <Separator />

                {/* Cost Optimization Recommendations */}
                {result.response.cost_optimization_recommendations && result.response.cost_optimization_recommendations.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-[#1a1f36]">Cost Optimization Recommendations</h3>
                    <div className="space-y-2">
                      {result.response.cost_optimization_recommendations.map((rec, idx) => (
                        <div key={idx} className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-sm text-amber-900">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Separator />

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
