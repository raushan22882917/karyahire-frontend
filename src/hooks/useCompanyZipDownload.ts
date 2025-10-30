import { useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { useCompanyQuestions } from "./useCompanyQuestions";
import { supabase } from "@/integrations/supabase/client";

export function useCompanyZipDownload() {
  const [isDownloading, setIsDownloading] = useState(false);
  const { data: questions } = useCompanyQuestions();

  const downloadCompanyFiles = async (companyName: string) => {
    if (!questions) return;

    setIsDownloading(true);
    
    try {
      const zip = new JSZip();
      const companyQuestions = questions.filter(
        q => q.company_name.toLowerCase() === companyName.toLowerCase() && q.file_url
      );

      if (companyQuestions.length === 0) {
        alert("No files found for this company");
        return;
      }

      // Create a folder for the company
      const companyFolder = zip.folder(companyName);
      
      // Create a README with question details
      let readmeContent = `# ${companyName} Interview Questions\n\n`;
      readmeContent += `Generated on: ${new Date().toLocaleString()}\n`;
      readmeContent += `Total files: ${companyQuestions.length}\n\n`;
      
      // Add each file to the ZIP
      for (const question of companyQuestions) {
        try {
          // Add question details to README
          readmeContent += `## ${question.position}\n`;
          readmeContent += `- **Type**: ${question.question_type}\n`;
          readmeContent += `- **Difficulty**: ${question.difficulty_level}\n`;
          readmeContent += `- **Round**: ${question.interview_round || 'Not specified'}\n`;
          readmeContent += `- **File**: ${question.file_name}\n`;
          if (question.tags && question.tags.length > 0) {
            readmeContent += `- **Tags**: ${question.tags.join(', ')}\n`;
          }
          readmeContent += `- **Uploaded by**: ${question.profiles?.full_name || 'Anonymous'}\n`;
          readmeContent += `- **Date**: ${new Date(question.created_at).toLocaleDateString()}\n\n`;

          // Download the file from Supabase storage
          if (question.file_url) {
            const response = await fetch(question.file_url);
            if (response.ok) {
              const blob = await response.blob();
              const fileName = question.file_name || `question-${question.id}`;
              companyFolder?.file(fileName, blob);
            }
          }
        } catch (error) {
          console.error(`Failed to download file for question ${question.id}:`, error);
          // Continue with other files even if one fails
        }
      }

      // Add README to the company folder
      companyFolder?.file("README.md", readmeContent);

      // Generate and save the ZIP
      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, `${companyName}_interview_questions.zip`);
      
    } catch (error) {
      console.error("Failed to create ZIP file:", error);
      alert("Failed to download files. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return {
    downloadCompanyFiles,
    isDownloading,
  };
}