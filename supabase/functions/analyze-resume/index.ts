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

    // Get user from auth
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError || !user) {
      throw new Error('User not authenticated')
    }

    // Parse the form data
    const formData = await req.formData()
    const file = formData.get('file') as File
    const analysisId = formData.get('analysis_id') as string

    if (!file) {
      throw new Error('No file provided')
    }

    if (!analysisId) {
      throw new Error('No analysis ID provided')
    }

    // Update status to processing
    await supabaseClient
      .from('resume_analyses')
      .update({
        analysis_status: 'processing',
        updated_at: new Date().toISOString()
      })
      .eq('id', analysisId)
      .eq('user_id', user.id)

    // Call the external API
    const apiFormData = new FormData()
    apiFormData.append('file', file)

    const response = await fetch('http://127.0.0.1:8000/analyze-resume', {
      method: 'POST',
      body: apiFormData,
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('External API error:', errorText)
      
      // Update status to failed
      await supabaseClient
        .from('resume_analyses')
        .update({
          analysis_status: 'failed',
          error_message: `External API request failed: ${response.status} - ${errorText}`,
          updated_at: new Date().toISOString()
        })
        .eq('id', analysisId)
        .eq('user_id', user.id)
      
      throw new Error(`External API request failed: ${response.status} - ${errorText}`)
    }

    const analysisResult = await response.json()

    // Update the analysis record with results
    const { error: updateError } = await supabaseClient
      .from('resume_analyses')
      .update({
        analysis_status: 'completed',
        analysis_data: analysisResult,
        updated_at: new Date().toISOString()
      })
      .eq('id', analysisId)
      .eq('user_id', user.id)

    if (updateError) {
      console.error('Failed to update analysis results:', updateError)
      throw new Error(`Failed to update analysis results: ${updateError.message}`)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: analysisResult,
        analysis_id: analysisId
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Error in analyze-resume function:', error)

    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
}) 