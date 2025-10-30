
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    const { jobId } = await req.json()
    
    if (!jobId) {
      throw new Error('Missing job ID')
    }

    // Get the Groq API key from Supabase secrets
    const groqApiKey = Deno.env.get('GROQ_API_KEY')
    if (!groqApiKey) {
      throw new Error('GROQ_API_KEY not configured')
    }

    // Get user from auth
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      throw new Error('User not authenticated')
    }

    // Get job details
    const { data: job, error: jobError } = await supabaseClient
      .from('jobs')
      .select(`
        *,
        companies (
          name,
          description
        )
      `)
      .eq('id', jobId)
      .single()

    if (jobError || !job) {
      throw new Error('Job not found')
    }

    // Get user's latest completed resume analysis
    const { data: resumeAnalysis, error: resumeError } = await supabaseClient
      .from('resume_analyses')
      .select('*')
      .eq('user_id', user.id)
      .eq('analysis_status', 'completed')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (resumeError || !resumeAnalysis) {
      throw new Error('No completed resume analysis found. Please upload and analyze your resume first.')
    }

    // Prepare job description for analysis
    const jobDescription = `
Job Title: ${job.title}
Company: ${job.companies?.name || 'Not specified'}
Location: ${job.location || 'Not specified'}
Job Type: ${job.job_type}
Experience Level: ${job.experience_level || 'Not specified'}
Salary Range: ${job.salary_min && job.salary_max ? `₹${job.salary_min.toLocaleString()} - ₹${job.salary_max.toLocaleString()} ${job.salary_type}` : 'Not specified'}
Skills Required: ${job.skills_required ? job.skills_required.join(', ') : 'Not specified'}
Education Required: ${job.education_required || 'Not specified'}
Description: ${job.description || 'Not specified'}
Company Description: ${job.companies?.description || 'Not specified'}
    `.trim()

    // Prepare resume data for analysis
    const resumeData = JSON.stringify(resumeAnalysis.analysis_data)

    // Create prompt for Groq
    const prompt = `
You are an expert job matching analyst. Analyze the following resume data against the job description and provide a detailed match assessment.

RESUME DATA:
${resumeData}

JOB DESCRIPTION:
${jobDescription}

Please provide a detailed analysis in the following JSON format:

{
  "match_percentage": [number between 0-100],
  "overall_assessment": "[Brief overall assessment]",
  "strengths": [
    "Strength 1",
    "Strength 2",
    "Strength 3"
  ],
  "gaps": [
    "Gap 1",
    "Gap 2",
    "Gap 3"
  ],
  "skill_matches": {
    "matched_skills": ["skill1", "skill2"],
    "missing_skills": ["skill3", "skill4"]
  },
  "experience_assessment": {
    "meets_requirements": true/false,
    "details": "Explanation of experience match"
  },
  "education_assessment": {
    "meets_requirements": true/false,
    "details": "Explanation of education match"
  },
  "recommendations": [
    "Recommendation 1",
    "Recommendation 2",
    "Recommendation 3"
  ],
  "confidence_score": [number between 0-100]
}

Analyze thoroughly and provide accurate matching percentages based on skills, experience, education, and overall fit.
    `

    // Call Groq API with updated model
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192', // Updated to a supported model
        messages: [
          {
            role: 'system',
            content: 'You are an expert job matching analyst. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Groq API error:', errorText)
      throw new Error(`Groq API request failed: ${response.status} - ${errorText}`)
    }

    const groqResult = await response.json()
    const analysisText = groqResult.choices[0].message.content

    // Parse the JSON response
    let matchAnalysis
    try {
      matchAnalysis = JSON.parse(analysisText)
    } catch (parseError) {
      console.error('Failed to parse Groq response:', analysisText)
      throw new Error('Failed to parse job matching analysis')
    }

    // Store the job match analysis
    const { data: matchData, error: matchError } = await supabaseClient
      .from('job_matches')
      .insert({
        user_id: user.id,
        job_id: jobId,
        resume_analysis_id: resumeAnalysis.id,
        match_percentage: matchAnalysis.match_percentage,
        analysis_data: matchAnalysis,
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (matchError) {
      console.error('Failed to store job match:', matchError)
      // Continue anyway, we can still return the analysis
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: matchAnalysis,
        job: {
          id: job.id,
          title: job.title,
          company: job.companies?.name
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Error in job-match function:', error)

    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})
