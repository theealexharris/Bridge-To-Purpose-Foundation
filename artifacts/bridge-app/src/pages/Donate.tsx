import React, { useState } from "react";
import { useCreateDonation, useGetDonationStats } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Heart, ShieldCheck, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PRESET_AMOUNTS = [25, 50, 100, 250, 500];

export default function Donate() {
  const [type, setType] = useState<"one_time" | "monthly">("one_time");
  const [amount, setAmount] = useState<number>(50);
  const [customAmount, setCustomAmount] = useState<string>("");
  
  const { data: stats } = useGetDonationStats();
  const createDonation = useCreateDonation();
  const { toast } = useToast();

  const handleAmountSelect = (val: number) => {
    setAmount(val);
    setCustomAmount("");
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    setCustomAmount(val);
    if (val) setAmount(parseInt(val, 10));
  };

  const handleDonate = () => {
    if (!amount || amount < 1) {
      toast({ title: "Please select a valid amount", variant: "destructive" });
      return;
    }
    
    createDonation.mutate({ data: { amount, type } }, {
      onSuccess: (res) => {
        // Redirect to Stripe checkout (simulated)
        if (res.url) {
          window.location.href = res.url;
        } else {
          toast({ title: "Donation initiated", description: "Redirecting to secure payment..." });
        }
      },
      onError: () => {
        toast({ title: "Failed to process donation", variant: "destructive" });
      }
    });
  };

  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <div className="bg-primary text-white py-20 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-accent to-transparent" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <Heart className="w-12 h-12 text-accent mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">Invest in Human Potential</h1>
          <p className="text-xl text-white/90 font-light leading-relaxed">
            Your support directly funds housing, mentorship, and recovery resources for individuals working hard to rebuild their lives.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-10 mb-20 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          
          {/* Form Area */}
          <Card className="lg:col-span-3 shadow-xl border-none">
            <CardContent className="p-8 md:p-10 space-y-8">
              
              <Tabs value={type} onValueChange={(v) => setType(v as any)} className="w-full">
                <TabsList className="grid w-full grid-cols-2 h-14 bg-muted">
                  <TabsTrigger value="one_time" className="text-base font-bold data-[state=active]:bg-white data-[state=active]:text-primary">Give Once</TabsTrigger>
                  <TabsTrigger value="monthly" className="text-base font-bold data-[state=active]:bg-white data-[state=active]:text-primary">Monthly</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="space-y-6">
                <label className="text-lg font-bold text-primary block">Select an Amount</label>
                <div className="grid grid-cols-3 gap-3">
                  {PRESET_AMOUNTS.map(preset => (
                    <Button
                      key={preset}
                      type="button"
                      variant={amount === preset && !customAmount ? "default" : "outline"}
                      className={`h-16 text-lg font-bold transition-all ${amount === preset && !customAmount ? "bg-primary text-white ring-2 ring-primary ring-offset-2" : "text-foreground hover:border-primary"}`}
                      onClick={() => handleAmountSelect(preset)}
                    >
                      ${preset}
                    </Button>
                  ))}
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-muted-foreground">$</span>
                    <Input 
                      value={customAmount}
                      onChange={handleCustomChange}
                      className={`h-16 pl-8 text-lg font-bold ${customAmount ? "ring-2 ring-primary ring-offset-2 border-primary" : ""}`}
                      placeholder="Custom"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t">
                <Button 
                  size="lg" 
                  className="w-full h-16 text-xl font-bold bg-accent text-primary hover:bg-accent/90 transition-transform active:scale-[0.98]"
                  onClick={handleDonate}
                  disabled={createDonation.isPending}
                >
                  {createDonation.isPending ? "Processing..." : `Donate $${amount || 0} ${type === 'monthly' ? 'Monthly' : ''}`}
                </Button>
                <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
                  <ShieldCheck className="w-4 h-4" /> Secure payment powered by Stripe
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Impact Stats Area */}
          <div className="lg:col-span-2 space-y-6 mt-10 lg:mt-0">
            <Card className="bg-secondary text-secondary-foreground border-none">
              <CardContent className="p-8">
                <h3 className="text-2xl font-serif font-bold mb-6">Your Impact</h3>
                <div className="space-y-6">
                  <div>
                    <p className="text-4xl font-bold mb-1">${stats?.totalRaised?.toLocaleString() || "1,250,000"}</p>
                    <p className="text-secondary-foreground/80 text-sm font-medium uppercase tracking-wide">Raised to Date</p>
                  </div>
                  <div>
                    <p className="text-4xl font-bold mb-1">{stats?.impactCount?.toLocaleString() || "2,500"}+</p>
                    <p className="text-secondary-foreground/80 text-sm font-medium uppercase tracking-wide">Lives Directly Restored</p>
                  </div>
                  <div className="pt-4 border-t border-secondary-foreground/20">
                    <p className="italic font-serif leading-relaxed text-secondary-foreground/90">
                      "Because of the foundation, I went from a halfway house to full-time employment and my own apartment in 6 months."
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="bg-muted rounded-2xl p-6 text-sm text-muted-foreground leading-relaxed">
              Bridge to Purpose Foundation is a registered 501(c)(3) nonprofit organization. Your contribution is tax-deductible to the extent allowed by law. You will receive a receipt for your records via email.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
