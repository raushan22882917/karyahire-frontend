import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const groqApiKey = Deno.env.get('GROQ_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, candidate } = await req.json();

    if (!groqApiKey) {
      throw new Error('GROQ_API_KEY not configured');
    }

    let prompt = '';
    
    switch (action) {
      case 'generate_insight':
        prompt = `As an AI hiring assistant, analyze this candidate profile and provide actionable insights:

Candidate: ${candidate.name}
Email: ${candidate.email}
Position: ${candidate.job_title}
Current Stage: ${candidate.current_stage}
Applied Date: ${candidate.applied_date}

Please provide:
1. Next recommended action
2. Key strengths to explore
3. Potential concerns to address
4. Interview questions to focus on
5. Timeline recommendation

Keep response concise and actionable (max 200 words).`;
        break;
        
      case 'process_optimization':
        prompt = `As an AI hiring consultant, analyze the current hiring process and suggest optimizations:

Current Process Data: ${JSON.stringify(candidate)}

Provide recommendations for:
1. Bottleneck identification
2. Stage improvement suggestions
3. Automation opportunities
4. Timeline optimization
5. Success rate improvement

Keep response practical and implementable.`;
        break;
        
      default:
        throw new Error('Invalid action type');
    }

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
            content: 'You are an expert AI hiring assistant specialized in recruitment process optimization and candidate evaluation. Provide clear, actionable insights that help recruiters make better decisions.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    const insight = data.choices[0].message.content;

    // Log the interaction for analytics
    console.log(`AI Assistant - Action: ${action}, Candidate: ${candidate.name}`);

    return new Response(
      JSON.stringify({ 
        insight,
        action,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in hiring-ai-assistant function:', error);
    
    return new Response(
      JSON.stringify({ 
        error: error.message,
        insight: 'Unable to generate AI insight at this time. Please try again later.'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});