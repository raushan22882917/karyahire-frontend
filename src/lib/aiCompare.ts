import { env } from "@/config/env";

// WARNING: Using the OpenAI API directly from the frontend will expose your API key and may not work due to CORS restrictions. This is NOT recommended for production use.
export async function getAIComparison({ job, resumeAnalysis }: { job: any, resumeAnalysis: any }) {
  const prompt = `
You are an expert recruiter. Compare the following job description and candidate's resume analysis. 
Return a JSON with: strengths, gaps, summary, and a match percentage (0-100).

Job:
${JSON.stringify(job, null, 2)}

Resume Analysis:
${JSON.stringify(resumeAnalysis, null, 2)}
`;

  const response = await fetch(env.OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-4",
      messages: [
        { role: "system", content: "You are an expert recruiter AI." },
        { role: "user", content: prompt }
      ],
      max_tokens: 512,
      temperature: 0.2
    })
  });

  if (!response.ok) {
    throw new Error("Failed to get AI comparison");
  }

  const data = await response.json();
  // Parse the model's response as JSON
  let aiResult;
  try {
    aiResult = JSON.parse(data.choices[0].message.content);
  } catch {
    aiResult = { summary: data.choices[0].message.content };
  }
  return aiResult;
}

export async function generateInterviewEmailWithGroq({ prompt, candidate, job, interview_time, zoom_link }: {
  prompt: string;
  candidate: any;
  job: any;
  interview_time: string;
  zoom_link?: string;
}): Promise<{ subject: string; body: string }> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  const apiUrl = import.meta.env.VITE_GROQ_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
  if (!apiKey) throw new Error('Groq API key not set');

  const companyName = job?.companies?.name || job?.company || '';
  const companyLocation = job?.companies?.location || '';
  const companyDescription = job?.companies?.description || '';
  const systemPrompt = `You are an AI assistant for recruiters. Generate a professional and friendly interview invitation email. Use the following details:\n\nCandidate: ${candidate?.full_name || ''} (${candidate?.email || ''})\nJob: ${job?.title || ''}\nInterview Time: ${interview_time}\n${zoom_link ? `Zoom Link: ${zoom_link}\n` : ''}Company Name: ${companyName}\n${companyLocation ? `Company Location: ${companyLocation}\n` : ''}${companyDescription ? `Company Description: ${companyDescription}\n` : ''}Prompt: ${prompt}\n\nRequirements:\n- The email must be detailed and use a professional, friendly tone.\n- Format the email properly with appropriate paragraphs and line breaks.\n- In the closing, always mention the company name (from the job/company info) in the 'Best regards' section, e.g., 'Best regards,\n[Company Name] Team'.\n- Return the subject and body as JSON: {\"subject\":\"...\",\"body\":\"...\"}`;

  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'user', content: systemPrompt },
      ],
      max_tokens: 1024,
      temperature: 0.7,
    }),
  });

  if (!res.ok) throw new Error('Groq API error');
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  try {
    const parsed = JSON.parse(content);
    return { subject: parsed.subject, body: parsed.body };
  } catch {
    return { subject: 'Interview Invitation', body: content || 'Error generating email' };
  }
} 