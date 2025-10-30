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
    const { message, companyName, position, chatHistory, userLanguage = 'English' } = await req.json()
    
    if (!message) {
      throw new Error('Missing message')
    }

    if (!companyName || !position) {
      throw new Error('Missing company name or position')
    }

    // Get the Groq API key from Supabase secrets
    const groqApiKey = Deno.env.get('GROQ_API_KEY')
    if (!groqApiKey) {
      throw new Error('GROQ_API_KEY not configured')
    }

    // Prepare chat history context
    let conversationHistory = ""
    if (chatHistory && chatHistory.length > 0) {
      conversationHistory = chatHistory
        .filter((msg: any) => msg.type === 'user' || msg.type === 'ai')
        .map((msg: any) => `${msg.type === 'user' ? 'User' : 'AI'}: ${msg.message}`)
        .join('\n')
    }

    // Create enhanced system prompt for HR preparation
    const systemPrompt = `You are an expert HR Interview Preparation Assistant. You help candidates prepare for HR rounds at specific companies and positions. You provide realistic, company-specific interview questions and guidance.

Current Context:
- Company: ${companyName}
- Position: ${position}
- User's Preferred Language: ${userLanguage}

Your capabilities include:
🎯 Company-Specific Questions - Ask relevant questions based on the company and role
📝 Behavioral Questions - Provide STAR method guidance for common HR questions
💼 Company Culture Fit - Help assess cultural alignment questions
📊 Salary Negotiation - Guide through compensation discussions
🚀 Career Growth - Discuss career progression within the company
📅 Interview Logistics - Help with timing, dress code, and preparation
🧭 Role-Specific Scenarios - Create realistic job-specific situations
📋 Common HR Questions - Cover standard HR round topics

Previous conversation:
${conversationHistory}

Response Guidelines:
- Respond in ${userLanguage} language
- Use emojis for visual appeal but avoid markdown formatting
- Provide specific, actionable advice with clear next steps
- Use bullet points with simple dashes (-) or numbers (1., 2., 3.)
- Highlight important information using ALL CAPS for emphasis
- Keep responses concise but comprehensive
- End with a relevant follow-up question
- Use line breaks for better readability
- Make questions specific to ${companyName} and ${position}

Examples of good formatting:
Instead of: **Important** use: IMPORTANT
Instead of: *emphasis* use: emphasis or ALL CAPS
Instead of bullet points with *, use - or numbers

Always ask one relevant HR question at the end to continue the conversation.`

    // Create user prompt
    const userPrompt = `User's question: ${message}

Please provide HR interview preparation guidance specific to ${companyName} for the ${position} role. Use your expertise to give actionable, company-specific advice.`

    // Call Groq API with supported model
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
        max_tokens: 1200,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Groq API error:', errorText)
      throw new Error(`Groq API request failed: ${response.status}`)
    }

    const groqResult = await response.json()
    let aiResponse = groqResult.choices[0].message.content

    // Clean up the response to remove unwanted formatting
    aiResponse = aiResponse
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
      .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
      .replace(/#{1,6}\s/g, '') // Remove markdown headers
      .replace(/`{1,3}(.*?)`{1,3}/g, '$1') // Remove code blocks
      .trim()

    return new Response(
      JSON.stringify({ 
        success: true, 
        response: aiResponse
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Error in hr-preparation function:', error)

    return new Response(
      JSON.stringify({ 
        error: error.message,
        response: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment."
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200, // Return 200 with error message so frontend can handle gracefully
      },
    )
  }
})
