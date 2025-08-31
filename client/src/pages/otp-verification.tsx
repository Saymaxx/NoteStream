import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { otpVerificationSchema, type OtpVerificationData } from "@shared/schema";
import { MailOpen, ArrowLeft } from "lucide-react";

export default function OtpVerification() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const storedEmail = localStorage.getItem('verificationEmail');
    if (!storedEmail) {
      setLocation('/signup');
      return;
    }
    setEmail(storedEmail);
  }, [setLocation]);

  const form = useForm<{ otp: string }>({
    resolver: zodResolver(otpVerificationSchema.pick({ otp: true })),
    defaultValues: {
      otp: "",
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: { otp: string }) => {
      const response = await apiRequest("POST", "/api/auth/verify-otp", {
        email,
        otp: data.otp,
      });
      return response.json();
    },
    onSuccess: (data) => {
      localStorage.setItem('authToken', data.token);
      localStorage.removeItem('verificationEmail');
      toast({
        title: "Email verified!",
        description: "Your account has been verified successfully.",
      });
      setLocation('/');
    },
    onError: (error: Error) => {
      toast({
        title: "Verification failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resendOtpMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/resend-otp", { email });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Code sent",
        description: "A new verification code has been sent to your email.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: { otp: string }) => {
    verifyOtpMutation.mutate(data);
  };

  const handleResendOtp = () => {
    resendOtpMutation.mutate();
  };

  const handleGoBack = () => {
    localStorage.removeItem('verificationEmail');
    setLocation('/signup');
  };

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-primary to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <MailOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">Check Your Email</h1>
            <p className="text-muted-foreground mt-2">
              We've sent a verification code to{" "}
              <span className="font-medium" data-testid="text-verification-email">{email}</span>
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="otp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Verification Code</FormLabel>
                    <FormControl>
                      <Input 
                        {...field}
                        placeholder="000000"
                        maxLength={6}
                        className="text-center text-2xl font-mono tracking-widest"
                        data-testid="input-otp"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-primary to-blue-500"
                disabled={verifyOtpMutation.isPending}
                data-testid="button-verify-email"
              >
                {verifyOtpMutation.isPending ? "Verifying..." : "Verify Email"}
              </Button>
            </form>
          </Form>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Didn't receive the code?{" "}
              <Button 
                variant="link" 
                className="px-0 text-primary hover:underline font-medium"
                onClick={handleResendOtp}
                disabled={resendOtpMutation.isPending}
                data-testid="button-resend-otp"
              >
                {resendOtpMutation.isPending ? "Sending..." : "Resend"}
              </Button>
            </p>
          </div>

          <Button 
            variant="ghost" 
            className="flex items-center text-muted-foreground hover:text-foreground"
            onClick={handleGoBack}
            data-testid="button-go-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to sign up
          </Button>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 flowing-bg items-center justify-center">
        <div className="text-center text-white max-w-md">
          <h2 className="text-4xl font-bold mb-4">Almost There!</h2>
          <p className="text-xl opacity-90">Just one more step to get started</p>
        </div>
      </div>
    </div>
  );
}
