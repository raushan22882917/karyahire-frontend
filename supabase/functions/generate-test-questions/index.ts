
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { prompt, numberOfQuestions, testType, difficulty } = await req.json()
    
    if (!prompt || !numberOfQuestions || !testType) {
      throw new Error('Missing required parameters')
    }

    // Get the Groq API key from Supabase secrets
    const groqApiKey = Deno.env.get('GROQ_API_KEY')
    if (!groqApiKey) {
      throw new Error('GROQ_API_KEY not configured')
    }

    // Create system prompt based on test type
    let systemPrompt = `You are an expert test question generator. Generate ${numberOfQuestions} ${difficulty} level ${testType} questions based on the given prompt.`
    
    if (testType === 'mcq') {
      systemPrompt += ` Each question should have exactly 4 options and indicate which option is correct (0-3 index).`
    }
    
    systemPrompt += ` Format your response as a valid JSON array with the following structure:
    [
      {
        "question": "Question text here",
        ${testType === 'mcq' ? '"options": ["Option 1", "Option 2", "Option 3", "Option 4"],' : ''}
        "correct_answer": ${testType === 'mcq' ? '0' : '"Correct answer text"'},
        "points": 1,
        "explanation": "Brief explanation of the correct answer"
      }
    ]
    
    Make sure to return ONLY the JSON array, no additional text or formatting.`

    const userPrompt = `Generate ${numberOfQuestions} ${difficulty} level ${testType} questions about: ${prompt}`

    // Call Groq API
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192',
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: userPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Groq API error:', errorText)
      throw new Error(`Groq API request failed: ${response.status}`)
    }

    const groqResult = await response.json()
    let aiResponse = groqResult.choices[0].message.content

    // Clean up the response to ensure it's valid JSON
    aiResponse = aiResponse.trim()
    if (aiResponse.startsWith('```json')) {
      aiResponse = aiResponse.replace(/```json\n?/g, '').replace(/```/g, '')
    }
    if (aiResponse.startsWith('```')) {
      aiResponse = aiResponse.replace(/```\n?/g, '').replace(/```/g, '')
    }

    // Parse the JSON response
    let questions
    try {
      questions = JSON.parse(aiResponse)
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResponse)
      throw new Error('Invalid response format from AI')
    }

    // Validate the questions structure
    if (!Array.isArray(questions)) {
      throw new Error('AI response is not an array')
    }

    // Ensure each question has required fields
    const validatedQuestions = questions.map((q, index) => {
      if (!q.question) {
        throw new Error(`Question ${index + 1} is missing question text`)
      }
      
      return {
        question: q.question,
        ...(testType === 'mcq' && { options: q.options || [] }),
        correct_answer: q.correct_answer,
        points: q.points || 1,
        explanation: q.explanation || ''
      }
    })

    return new Response(
      JSON.stringify({ 
        success: true, 
        questions: validatedQuestions
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Error in generate-test-questions function:', error)

    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to generate questions',
        success: false
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})
