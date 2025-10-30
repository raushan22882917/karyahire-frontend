import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Calendar, Mail, Phone, MapPin, Scale, Shield, Users, AlertTriangle } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Terms = () => {
  const downloadPDF = async () => {
    try {
      const element = document.getElementById('terms-content');
      if (!element) return;

      // Create a temporary container with better styling for PDF
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.width = '800px';
      tempContainer.style.backgroundColor = 'white';
      tempContainer.style.color = 'black';
      tempContainer.style.padding = '40px';
      tempContainer.style.fontFamily = 'Arial, sans-serif';
      
      // Clone the content and modify styles for PDF
      const clonedElement = element.cloneNode(true) as HTMLElement;
      clonedElement.style.backgroundColor = 'white';
      clonedElement.style.color = 'black';
      clonedElement.style.padding = '0';
      
      // Update text colors for better PDF readability
      const allElements = clonedElement.querySelectorAll('*');
      allElements.forEach((el) => {
        const element = el as HTMLElement;
        if (element.style.color === 'rgb(255, 255, 255)' || element.style.color === 'white') {
          element.style.color = 'black';
        }
        if (element.style.backgroundColor?.includes('gray-900') || element.style.backgroundColor?.includes('black')) {
          element.style.backgroundColor = 'white';
        }
      });
      
      tempContainer.appendChild(clonedElement);
      document.body.appendChild(tempContainer);

      // Generate PDF
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Clean up
      document.body.removeChild(tempContainer);
      
      // Download PDF
      pdf.save('karyahire-terms-of-service.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      // Fallback to simple HTML download
      const element = document.createElement('a');
      const file = new Blob([document.getElementById('terms-content')?.innerHTML || ''], {type: 'text/html'});
      element.href = URL.createObjectURL(file);
      element.download = 'karyahire-terms-of-service.html';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <Navigation />
      
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-4 bg-orange-500/10 rounded-full mb-8">
            <Scale className="h-12 w-12 text-orange-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 font-heading">
            Terms of Service
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed font-body">
            Please read these terms carefully. By using karyahire, you agree to be bound by these terms and conditions.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={downloadPDF}
              className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-8 rounded-lg transition-colors duration-300 flex items-center gap-2"
            >
              <Download className="h-5 w-5" />
              Download PDF
            </Button>
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Calendar className="h-4 w-4" />
              Last updated: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>

        <div id="terms-content" className="space-y-8">
          {/* Introduction */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <FileText className="h-6 w-6 text-orange-500" />
                Agreement to Terms
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 leading-relaxed font-body text-lg">
                Welcome to <span className="text-orange-400 font-semibold">karyahire</span>, an AI-powered career platform connecting talent with opportunity. 
                These Terms of Service ("Terms") govern your use of our website, mobile applications, and related services (collectively, the "Service"). 
                By accessing or using our Service, you agree to be bound by these Terms.
              </p>
              <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <p className="text-orange-300 text-sm font-medium">
                  <strong>Important:</strong> If you do not agree to these Terms, please do not use our Service. We reserve the right to modify these Terms at any time.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Service Description */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Users className="h-6 w-6 text-orange-500" />
                Service Description
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-6 font-body text-lg">
                karyahire provides the following services to our users:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">For Job Seekers</h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• AI-powered job matching and recommendations</li>
                      <li>• Resume optimization and career guidance</li>
                      <li>• Access to exclusive job opportunities</li>
                      <li>• Professional networking and mentorship</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">For Recruiters</h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Advanced candidate search and filtering</li>
                      <li>• AI-powered resume screening</li>
                      <li>• Job posting and management tools</li>
                      <li>• Analytics and reporting dashboard</li>
                    </ul>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">Platform Features</h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• User account management and profiles</li>
                      <li>• Communication and messaging tools</li>
                      <li>• Skill assessments and certifications</li>
                      <li>• Career development resources</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">AI Services</h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Intelligent job-candidate matching</li>
                      <li>• Resume analysis and optimization</li>
                      <li>• Career path recommendations</li>
                      <li>• Interview preparation assistance</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User Responsibilities */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Shield className="h-6 w-6 text-orange-500" />
                User Responsibilities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-6 font-body text-lg">
                As a user of karyahire, you agree to the following responsibilities:
              </p>
              <div className="space-y-6">
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Account Information</h5>
                  <ul className="text-gray-300 space-y-2 font-body">
                    <li>• Provide accurate, current, and complete information</li>
                    <li>• Maintain the security of your account credentials</li>
                    <li>• Update your information promptly when changes occur</li>
                    <li>• Notify us immediately of any unauthorized access</li>
                  </ul>
                </div>
                
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Prohibited Activities</h5>
                  <ul className="text-gray-300 space-y-2 font-body">
                    <li>• Posting false, misleading, or fraudulent information</li>
                    <li>• Violating any applicable laws or regulations</li>
                    <li>• Harassing, threatening, or abusing other users</li>
                    <li>• Attempting to gain unauthorized access to our systems</li>
                    <li>• Using automated tools to access or scrape our platform</li>
                    <li>• Sharing your account credentials with others</li>
                  </ul>
                </div>
                
                <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <h5 className="text-red-400 font-semibold mb-3 text-lg font-heading">Content Standards</h5>
                  <p className="text-gray-300 font-body mb-3">
                    All content you post must comply with our content standards:
                  </p>
                  <ul className="text-gray-300 space-y-2 font-body">
                    <li>• Be professional and relevant to career development</li>
                    <li>• Not contain discriminatory, offensive, or inappropriate material</li>
                    <li>• Respect intellectual property rights of others</li>
                    <li>• Not include spam, advertisements, or promotional content</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Intellectual Property */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <FileText className="h-6 w-6 text-orange-500" />
                Intellectual Property Rights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Our Intellectual Property</h5>
                  <p className="text-gray-300 font-body mb-3">
                    The Service and its original content, features, and functionality are owned by karyahire and are protected by 
                    international copyright, trademark, patent, trade secret, and other intellectual property laws.
                  </p>
                  <ul className="text-gray-300 space-y-2 font-body">
                    <li>• All trademarks, logos, and service marks are our property</li>
                    <li>• Our AI algorithms and matching technology are proprietary</li>
                    <li>• Platform design, layout, and user interface are protected</li>
                    <li>• Software code and technical documentation are confidential</li>
                  </ul>
                </div>
                
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Your Content</h5>
                  <p className="text-gray-300 font-body mb-3">
                    You retain ownership of content you post to our platform, but grant us certain rights to use it:
                  </p>
                  <ul className="text-gray-300 space-y-2 font-body">
                    <li>• License to display, distribute, and modify your content</li>
                    <li>• Right to use your content for service improvement</li>
                    <li>• Permission to share relevant information with employers</li>
                    <li>• Ability to remove content that violates our terms</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Privacy and Data */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Shield className="h-6 w-6 text-orange-500" />
                Privacy and Data Protection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-6 font-body text-lg">
                Your privacy is important to us. Our data practices are governed by our Privacy Policy:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-2">Data Collection</h5>
                  <ul className="text-gray-300 space-y-1 font-body text-sm">
                    <li>• Personal and professional information</li>
                    <li>• Usage analytics and platform interactions</li>
                    <li>• Communication preferences and settings</li>
                    <li>• Technical data and device information</li>
                  </ul>
                </div>
                <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-2">Data Usage</h5>
                  <ul className="text-gray-300 space-y-1 font-body text-sm">
                    <li>• AI-powered job matching and recommendations</li>
                    <li>• Platform improvement and feature development</li>
                    <li>• Communication and customer support</li>
                    <li>• Legal compliance and security measures</li>
                  </ul>
                </div>
              </div>
              <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <p className="text-orange-300 text-sm font-medium">
                  <strong>Privacy Policy:</strong> For detailed information about our data practices, please review our 
                  <a href="/privacy" className="text-orange-400 hover:text-orange-300 underline ml-1">Privacy Policy</a>.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Limitation of Liability */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-orange-500" />
                Limitation of Liability
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Service Availability</h5>
                  <p className="text-gray-300 font-body">
                    While we strive to maintain high service availability, karyahire is provided "as is" without warranties. 
                    We do not guarantee uninterrupted access or error-free operation of our platform.
                  </p>
                </div>
                
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Job Matching</h5>
                  <p className="text-gray-300 font-body">
                    Our AI-powered matching is designed to assist in career decisions but does not guarantee job placement, 
                    interview success, or career outcomes. Users are responsible for their own career decisions and outcomes.
                  </p>
                </div>
                
                <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <h5 className="text-red-400 font-semibold mb-3 text-lg font-heading">Liability Limitations</h5>
                  <p className="text-gray-300 font-body mb-3">
                    To the maximum extent permitted by law, karyahire shall not be liable for:
                  </p>
                  <ul className="text-gray-300 space-y-2 font-body">
                    <li>• Indirect, incidental, or consequential damages</li>
                    <li>• Loss of profits, data, or business opportunities</li>
                    <li>• Damages resulting from third-party actions</li>
                    <li>• Service interruptions or technical issues</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Termination */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Users className="h-6 w-6 text-orange-500" />
                Account Termination
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Termination by You</h5>
                  <p className="text-gray-300 font-body mb-3">
                    You may terminate your account at any time by:
                  </p>
                  <ul className="text-gray-300 space-y-2 font-body">
                    <li>• Using the account deletion feature in your settings</li>
                    <li>• Contacting our support team</li>
                    <li>• Sending a written request to our registered address</li>
                  </ul>
                </div>
                
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Termination by Us</h5>
                  <p className="text-gray-300 font-body mb-3">
                    We may suspend or terminate your account if you:
                  </p>
                  <ul className="text-gray-300 space-y-2 font-body">
                    <li>• Violate these Terms of Service</li>
                    <li>• Engage in fraudulent or illegal activities</li>
                    <li>• Provide false or misleading information</li>
                    <li>• Abuse our platform or other users</li>
                  </ul>
                </div>
                
                <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                  <h5 className="text-orange-400 font-semibold mb-3 text-lg font-heading">Effect of Termination</h5>
                  <p className="text-gray-300 font-body">
                    Upon termination, your right to use the Service ceases immediately. We may retain certain information 
                    as required by law or for legitimate business purposes, subject to our Privacy Policy.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading">Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-6 font-body text-lg">
                If you have any questions about these Terms of Service, please contact us:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-start gap-4 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <Mail className="h-5 w-5 text-orange-400" />
                    </div>
                    <div>
                      <h5 className="text-white font-semibold mb-1">Email Support</h5>
                      <a href="mailto:legal@karyahire.com" className="text-orange-400 hover:text-orange-300 transition-colors font-body">
                        legal@karyahire.com
                      </a>
                      <p className="text-gray-400 text-sm mt-1 font-body">For legal and terms-related inquiries</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <Phone className="h-5 w-5 text-orange-400" />
                    </div>
                    <div>
                      <h5 className="text-white font-semibold mb-1">Phone Support</h5>
                      <a href="tel:+919876543210" className="text-orange-400 hover:text-orange-300 transition-colors font-body">
                        +91 98765 43210
                      </a>
                      <p className="text-gray-400 text-sm mt-1 font-body">Mon-Fri, 9 AM - 6 PM IST</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <MapPin className="h-5 w-5 text-orange-400" />
                    </div>
                    <div>
                      <h5 className="text-white font-semibold mb-1">Registered Office</h5>
                      <p className="text-gray-300 font-body">
                        karyahire Technologies Pvt. Ltd.<br />
                        123 Tech Park, Electronic City<br />
                        Bangalore, Karnataka 560001<br />
                        India
                      </p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">General Support</h5>
                    <p className="text-gray-300 font-body text-sm mb-2">
                      For general questions and support:
                    </p>
                    <a href="mailto:support@karyahire.com" className="text-orange-400 hover:text-orange-300 transition-colors font-body text-sm">
                      support@karyahire.com
                    </a>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 p-6 bg-gradient-to-r from-orange-500/10 to-orange-600/10 border border-orange-500/20 rounded-lg">
                <h5 className="text-orange-400 font-semibold mb-3">Terms Updates</h5>
                <p className="text-gray-300 font-body mb-3">
                  We may update these Terms of Service from time to time. We will notify you of any material changes by:
                </p>
                <ul className="text-gray-300 space-y-1 font-body text-sm">
                  <li>• Sending an email notification to your registered email address</li>
                  <li>• Displaying a prominent notice on our platform</li>
                  <li>• Updating the "Last Updated" date at the top of these terms</li>
                </ul>
                <div className="mt-4 flex items-center gap-2 text-gray-400 text-sm">
                  <Calendar className="h-4 w-4" />
                  Last updated: {new Date().toLocaleDateString()}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default Terms;
