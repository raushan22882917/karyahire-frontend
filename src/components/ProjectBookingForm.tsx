
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { CreditCard, User, Mail, Phone, ShoppingCart, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ProjectCatalog } from '@/hooks/useProjectsCatalog';

interface ProjectBookingFormProps {
  project: ProjectCatalog;
  children: React.ReactNode;
}

export const ProjectBookingForm = ({ project, children }: ProjectBookingFormProps) => {
  const [bookingType, setBookingType] = useState<'project_only' | 'with_mentor'>('project_only');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'paypal'>('razorpay');
  const [customerDetails, setCustomerDetails] = useState({
    fullName: '',
    email: '',
    phone: '',
    notes: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const selectedPrice = bookingType === 'project_only' 
    ? project.price_without_mentor 
    : project.price_with_mentor;

  const handleBooking = async () => {
    setIsLoading(true);
    
    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        toast({
          title: "Authentication Required",
          description: "Please login to book a project.",
          variant: "destructive",
        });
        return;
      }

      // Create booking record
      const { data: booking, error: bookingError } = await supabase
        .from('project_bookings')
        .insert({
          user_id: user.id,
          project_id: project.id,
          booking_type: bookingType,
          amount: selectedPrice,
          payment_method: paymentMethod,
          customer_details: customerDetails
        })
        .select()
        .single();

      if (bookingError) throw bookingError;

      // Here you would integrate with actual payment gateways
      // For now, we'll simulate a successful booking
      toast({
        title: "Booking Created!",
        description: `Your ${bookingType === 'project_only' ? 'project' : 'project with mentor'} booking has been created. You will receive payment instructions via email.`,
      });

      // Reset form
      setCustomerDetails({
        fullName: '',
        email: '',
        phone: '',
        notes: ''
      });

    } catch (error) {
      console.error('Booking error:', error);
      toast({
        title: "Booking Failed",
        description: "There was an error creating your booking. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl">Book Project: {project.title}</AlertDialogTitle>
          <AlertDialogDescription>
            Complete your booking details and choose your preferred payment method.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-6">
          {/* Booking Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select Package</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={bookingType} onValueChange={(value) => setBookingType(value as 'project_only' | 'with_mentor')}>
                <div className="flex items-center space-x-2 p-4 border rounded-lg">
                  <RadioGroupItem value="project_only" id="project_only" />
                  <div className="flex-1">
                    <Label htmlFor="project_only" className="text-base font-medium cursor-pointer">
                      Project Only - ${(project.price_without_mentor / 100).toFixed(2)}
                    </Label>
                    <p className="text-sm text-gray-600">Complete source code, documentation, and video tutorials</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg">
                  <RadioGroupItem value="with_mentor" id="with_mentor" />
                  <div className="flex-1">
                    <Label htmlFor="with_mentor" className="text-base font-medium cursor-pointer">
                      With Personal Mentor - ${(project.price_with_mentor / 100).toFixed(2)}
                    </Label>
                    <p className="text-sm text-gray-600">Everything above + 1-on-1 mentorship sessions, code reviews, and 30 days support</p>
                  </div>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Customer Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    value={customerDetails.fullName}
                    onChange={(e) => setCustomerDetails(prev => ({ ...prev, fullName: e.target.value }))}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerDetails.email}
                    onChange={(e) => setCustomerDetails(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={customerDetails.phone}
                  onChange={(e) => setCustomerDetails(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter your phone number"
                />
              </div>
              <div>
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={customerDetails.notes}
                  onChange={(e) => setCustomerDetails(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any specific requirements or questions?"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Method</CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as 'razorpay' | 'paypal')}>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="razorpay" id="razorpay" />
                  <Label htmlFor="razorpay" className="cursor-pointer flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Razorpay (Cards, UPI, Wallets)
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg">
                  <RadioGroupItem value="paypal" id="paypal" />
                  <Label htmlFor="paypal" className="cursor-pointer flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    PayPal
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Package:</span>
                  <Badge variant="secondary">
                    {bookingType === 'project_only' ? 'Project Only' : 'With Mentor'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>Payment Method:</span>
                  <span className="capitalize">{paymentMethod}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold text-lg">
                  <span>Total:</span>
                  <span>${(selectedPrice / 100).toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleBooking}
            disabled={isLoading || !customerDetails.fullName || !customerDetails.email}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? 'Processing...' : `Pay $${(selectedPrice / 100).toFixed(2)}`}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
