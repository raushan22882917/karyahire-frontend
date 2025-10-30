
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Eye, Lock, Database, Users, FileText, Download, Calendar, Mail, Phone, MapPin } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const Privacy = () => {
  const downloadPDF = async () => {
    try {
      const element = document.getElementById('privacy-content');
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
      pdf.save('karyahire-privacy-policy.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      // Fallback to simple HTML download
      const element = document.createElement('a');
      const file = new Blob([document.getElementById('privacy-content')?.innerHTML || ''], {type: 'text/html'});
      element.href = URL.createObjectURL(file);
      element.download = 'karyahire-privacy-policy.html';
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
            <Shield className="h-12 w-12 text-orange-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 font-heading">
            Privacy Policy
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed font-body">
            Your privacy is our priority. Learn how we collect, use, and protect your personal information with complete transparency.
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

        <div id="privacy-content" className="space-y-8">
          {/* Introduction */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Shield className="h-6 w-6 text-orange-500" />
                Introduction
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 leading-relaxed font-body text-lg">
                At <span className="text-orange-400 font-semibold">karyahire</span>, we are deeply committed to protecting your privacy and ensuring the security of your personal information. 
                This comprehensive Privacy Policy outlines our practices regarding the collection, use, disclosure, and protection of your information when you interact with our AI-powered career platform. 
                By using our services, you acknowledge and agree to the collection and use of information in accordance with this policy.
              </p>
              <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <p className="text-orange-300 text-sm font-medium">
                  <strong>Important:</strong> This policy applies to all users of karyahire, including job seekers, recruiters, and visitors to our platform.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Information We Collect */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Database className="h-6 w-6 text-orange-500" />
                Information We Collect
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div>
                <h4 className="font-semibold text-orange-400 mb-4 text-xl font-heading">Personal Information</h4>
                <p className="text-gray-300 mb-4 font-body">We collect the following categories of personal information to provide you with our services:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h5 className="text-white font-medium">Identity & Contact Information</h5>
                    <ul className="list-disc list-inside text-gray-300 space-y-2 font-body">
                      <li>Full name and professional title</li>
                      <li>Email address and phone number</li>
                      <li>Mailing address and location data</li>
                      <li>Profile photographs and avatars</li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h5 className="text-white font-medium">Professional Information</h5>
                    <ul className="list-disc list-inside text-gray-300 space-y-2 font-body">
                      <li>Resume, CV, and portfolio materials</li>
                      <li>Work experience and employment history</li>
                      <li>Skills, certifications, and qualifications</li>
                      <li>Education background and achievements</li>
                </ul>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-orange-400 mb-4 text-xl font-heading">Usage & Technical Information</h4>
                <p className="text-gray-300 mb-4 font-body">We automatically collect technical and usage data to improve our services:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h5 className="text-white font-medium">Technical Data</h5>
                    <ul className="list-disc list-inside text-gray-300 space-y-2 font-body">
                      <li>IP address and device identifiers</li>
                      <li>Browser type, version, and settings</li>
                      <li>Operating system and device information</li>
                      <li>Network connection details</li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h5 className="text-white font-medium">Usage Analytics</h5>
                    <ul className="list-disc list-inside text-gray-300 space-y-2 font-body">
                      <li>Pages visited and time spent</li>
                      <li>Feature usage and interaction patterns</li>
                      <li>Search queries and job applications</li>
                      <li>Communication preferences and settings</li>
                </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How We Use Your Information */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Eye className="h-6 w-6 text-orange-500" />
                How We Use Your Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-6 font-body text-lg">We use your information for the following legitimate business purposes:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">Service Delivery</h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Provide and maintain our AI-powered platform</li>
                      <li>• Match candidates with relevant opportunities</li>
                      <li>• Deliver personalized career guidance</li>
                      <li>• Process job applications and communications</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">Platform Enhancement</h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Improve AI algorithms and matching accuracy</li>
                      <li>• Develop new features and capabilities</li>
                      <li>• Analyze usage patterns for optimization</li>
                      <li>• Conduct research and development</li>
                    </ul>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">Communication & Support</h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Send important account notifications</li>
                      <li>• Provide customer support and assistance</li>
                      <li>• Share relevant career opportunities</li>
                      <li>• Send marketing communications (with consent)</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">Legal & Security</h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Ensure platform security and integrity</li>
                      <li>• Comply with legal obligations</li>
                      <li>• Prevent fraud and abuse</li>
                      <li>• Resolve disputes and enforce agreements</li>
              </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Information Sharing */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Users className="h-6 w-6 text-orange-500" />
                Information Sharing and Disclosure
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                <h4 className="font-semibold text-orange-400 mb-3 text-lg font-heading">With Employers and Recruiters</h4>
                <p className="text-gray-300 font-body leading-relaxed">
                  When you apply for positions or express interest in opportunities, we share relevant profile information 
                  with potential employers and recruiters to facilitate the matching process. This includes your professional 
                  summary, skills, experience, and portfolio materials.
                </p>
                <div className="mt-3 text-sm text-orange-300">
                  <strong>Note:</strong> We never share your contact information without your explicit consent.
                </div>
              </div>
              
              <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                <h4 className="font-semibold text-orange-400 mb-3 text-lg font-heading">Trusted Service Providers</h4>
                <p className="text-gray-300 font-body leading-relaxed">
                  We may share information with carefully selected third-party service providers who assist us in 
                  operating our platform, including cloud hosting, analytics, email services, and AI processing. 
                  All service providers are bound by strict confidentiality agreements.
                </p>
              </div>
              
              <div className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-lg">
                <h4 className="font-semibold text-orange-400 mb-3 text-lg font-heading">Legal Compliance</h4>
                <p className="text-gray-300 font-body leading-relaxed">
                  We may disclose your information when required by law, regulation, legal process, or governmental request. 
                  This includes responding to court orders, subpoenas, or other legal requirements.
                </p>
              </div>
              
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-lg">
                <h4 className="font-semibold text-red-400 mb-3 text-lg font-heading">We Never Sell Your Data</h4>
                <p className="text-gray-300 font-body leading-relaxed">
                  <span className="text-orange-400 font-semibold">karyahire</span> does not sell, rent, or trade your personal information to third parties for marketing purposes. 
                  Your data is only shared as described in this policy or with your explicit consent.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Data Security */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <Lock className="h-6 w-6 text-orange-500" />
                Data Security & Protection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-6 font-body text-lg">
                We implement comprehensive security measures to protect your personal information:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Lock className="h-4 w-4 text-green-400" />
                    </div>
                    <div>
                      <h5 className="text-green-400 font-semibold mb-1">Encryption</h5>
                      <p className="text-gray-300 text-sm font-body">All data is encrypted in transit (TLS 1.3) and at rest (AES-256)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Shield className="h-4 w-4 text-blue-400" />
                    </div>
                    <div>
                      <h5 className="text-blue-400 font-semibold mb-1">Access Controls</h5>
                      <p className="text-gray-300 text-sm font-body">Multi-factor authentication and role-based access controls</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
                    <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Database className="h-4 w-4 text-purple-400" />
                    </div>
                    <div>
                      <h5 className="text-purple-400 font-semibold mb-1">Secure Storage</h5>
                      <p className="text-gray-300 text-sm font-body">Data stored in SOC 2 compliant cloud infrastructure</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Eye className="h-4 w-4 text-orange-400" />
                    </div>
                    <div>
                      <h5 className="text-orange-400 font-semibold mb-1">Monitoring</h5>
                      <p className="text-gray-300 text-sm font-body">24/7 security monitoring and threat detection</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <p className="text-orange-300 text-sm font-medium">
                  <strong>Security Updates:</strong> We regularly update our security measures and conduct third-party security audits to ensure the highest level of protection.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Your Rights */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading flex items-center gap-3">
                <FileText className="h-6 w-6 text-orange-500" />
                Your Rights and Choices
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-6 font-body text-lg">You have comprehensive rights regarding your personal information:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2 flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      Access & Portability
                    </h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Request access to your personal data</li>
                      <li>• Download your data in portable formats</li>
                      <li>• View your data processing activities</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2 flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      Control & Correction
                    </h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Correct inaccurate information</li>
                      <li>• Update your profile and preferences</li>
                      <li>• Restrict processing of your data</li>
                    </ul>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2 flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Deletion & Opt-out
                    </h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Request deletion of your account</li>
                      <li>• Opt-out of marketing communications</li>
                      <li>• Withdraw consent for data processing</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2 flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      Objection & Complaints
                    </h5>
                    <ul className="text-gray-300 space-y-1 font-body text-sm">
                      <li>• Object to automated decision-making</li>
                      <li>• File complaints with supervisory authorities</li>
                      <li>• Request data processing explanations</li>
              </ul>
                  </div>
                </div>
              </div>
              <div className="mt-6 p-6 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                <h5 className="text-orange-400 font-semibold mb-3">How to Exercise Your Rights</h5>
                <p className="text-gray-300 font-body mb-3">
                  To exercise any of these rights, please contact our Privacy Team:
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a href="mailto:privacy@karyahire.com" className="flex items-center gap-2 text-orange-400 hover:text-orange-300 transition-colors">
                    <Mail className="h-4 w-4" />
                    privacy@karyahire.com
                  </a>
                  <span className="text-gray-500 hidden sm:block">•</span>
                  <span className="text-gray-300 text-sm">Response within 30 days</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card className="bg-gray-900/80 backdrop-blur-sm border border-orange-500/20 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader>
              <CardTitle className="text-white text-2xl font-heading">Contact Our Privacy Team</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-300 mb-6 font-body text-lg">
                If you have any questions about this Privacy Policy or our data practices, please don't hesitate to contact us:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-start gap-4 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <Mail className="h-5 w-5 text-orange-400" />
                    </div>
                    <div>
                      <h5 className="text-white font-semibold mb-1">Email Support</h5>
                      <a href="mailto:privacy@karyahire.com" className="text-orange-400 hover:text-orange-300 transition-colors font-body">
                        privacy@karyahire.com
                      </a>
                      <p className="text-gray-400 text-sm mt-1 font-body">Response within 24-48 hours</p>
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
                      <h5 className="text-white font-semibold mb-1">Office Address</h5>
                      <p className="text-gray-300 font-body">
                        karyahire Technologies Pvt. Ltd.<br />
                        123 Tech Park, Electronic City<br />
                        Bangalore, Karnataka 560001<br />
                        India
                      </p>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <h5 className="text-orange-400 font-semibold mb-2">Data Protection Officer</h5>
                    <p className="text-gray-300 font-body text-sm">
                      For GDPR-related inquiries, contact our Data Protection Officer at:
                    </p>
                    <a href="mailto:dpo@karyahire.com" className="text-orange-400 hover:text-orange-300 transition-colors font-body text-sm">
                      dpo@karyahire.com
                    </a>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 p-6 bg-gradient-to-r from-orange-500/10 to-orange-600/10 border border-orange-500/20 rounded-lg">
                <h5 className="text-orange-400 font-semibold mb-3">Policy Updates</h5>
                <p className="text-gray-300 font-body mb-3">
                  We may update this Privacy Policy from time to time. We will notify you of any material changes by:
                </p>
                <ul className="text-gray-300 space-y-1 font-body text-sm">
                  <li>• Sending an email notification to your registered email address</li>
                  <li>• Displaying a prominent notice on our platform</li>
                  <li>• Updating the "Last Updated" date at the top of this policy</li>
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

export default Privacy;
