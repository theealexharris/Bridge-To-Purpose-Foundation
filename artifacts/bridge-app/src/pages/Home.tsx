import React from "react";
import { motion } from "framer-motion";
import { useGetDonationStats, useListTestimonials, useListEvents, useSubscribeNewsletter, useSubmitContact } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Heart, ArrowRight, Activity, HandHeart, Calendar } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters")
});

const newsletterSchema = z.object({
  email: z.string().email("Invalid email"),
  firstName: z.string().optional()
});

export default function Home() {
  const { data: stats } = useGetDonationStats();
  const { data: testimonialsData } = useListTestimonials();
  const { data: eventsData } = useListEvents({ upcoming: true, limit: 3 });
  
  const { toast } = useToast();
  
  const contactForm = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" }
  });
  
  const newsletterForm = useForm<z.infer<typeof newsletterSchema>>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "", firstName: "" }
  });

  const submitContactMutation = useSubmitContact();
  const subscribeNewsletterMutation = useSubscribeNewsletter();

  const onContactSubmit = (data: z.infer<typeof contactSchema>) => {
    submitContactMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Message Sent", description: "We will get back to you shortly." });
        contactForm.reset();
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to send message.", variant: "destructive" });
      }
    });
  };

  const onNewsletterSubmit = (data: z.infer<typeof newsletterSchema>) => {
    subscribeNewsletterMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Subscribed!", description: "Thank you for joining our newsletter." });
        newsletterForm.reset();
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to subscribe.", variant: "destructive" });
      }
    });
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const stagger = {
    visible: { transition: { staggerChildren: 0.1 } }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Section */}
      <section className="relative w-full h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-primary/80 mix-blend-multiply z-10" />
          <img src="/hero-bg.png" alt="Community Center" className="w-full h-full object-cover" />
        </div>
        <div className="container relative z-20 mx-auto px-4 text-center">
          <motion.div initial="hidden" animate="visible" variants={fadeIn} className="max-w-3xl mx-auto space-y-6">
            <h1 className="text-5xl md:text-7xl font-serif font-bold text-white leading-tight">
              Building Bridges.<br/>Restoring Lives.<br/><span className="text-accent">Creating Purpose.</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 font-light max-w-2xl mx-auto">
              A lifeline for military veterans, individuals in recovery, formerly incarcerated individuals, and inner-city youth.
            </p>
            <div className="flex flex-wrap gap-4 justify-center pt-8">
              <Link href="/donate">
                <Button size="lg" className="bg-accent text-primary font-bold hover:bg-accent/90 text-lg px-8 h-14">
                  Give Support
                </Button>
              </Link>
              <Link href="/resources">
                <Button size="lg" variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20 text-lg px-8 h-14 backdrop-blur">
                  Find Resources
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Impact Stats */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { label: "Lives Impacted", value: stats?.impactCount || "2,500+", icon: Heart },
              { label: "Total Raised", value: stats?.totalRaised ? `$${stats.totalRaised.toLocaleString()}` : "$1.2M+", icon: Activity },
              { label: "Active Donors", value: stats?.totalDonors || "850+", icon: Users },
              { label: "Programs", value: "24", icon: HandHeart }
            ].map((stat, i) => (
              <motion.div key={i} variants={fadeIn} className="text-center p-6 rounded-2xl bg-background border border-border/50">
                <div className="w-12 h-12 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-4xl font-bold text-primary mb-2">{stat.value}</h3>
                <p className="text-muted-foreground font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 3. Populations Served */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-4">Who We Serve</h2>
            <p className="text-lg text-muted-foreground">We provide tailored support systems for individuals facing unique structural challenges.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "Military Veterans", img: "/veterans.png", desc: "Transition assistance, mental health support, and community building." },
              { title: "Recovery", img: "/recovery.png", desc: "Structured environments and resources for sustained sobriety." },
              { title: "Reentry", img: "/reentry.png", desc: "Employment pathways and housing for the formerly incarcerated." },
              { title: "Youth", img: "/youth.png", desc: "Mentorship and educational resources for inner-city youth." }
            ].map((pop, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="group relative rounded-2xl overflow-hidden aspect-[3/4]">
                <img src={pop.img} alt={pop.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h3 className="text-2xl font-bold mb-2">{pop.title}</h3>
                  <p className="text-white/80 text-sm">{pop.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Success Stories */}
      <section className="py-24 bg-primary text-white">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4 text-accent">Stories of Hope</h2>
            <p className="text-white/80">Real impact from the people who make our community strong.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonialsData?.data?.slice(0, 3).map((testimonial) => (
              <Card key={testimonial.id} className="bg-white/5 border-none text-white backdrop-blur">
                <CardContent className="p-8">
                  <Heart className="w-8 h-8 text-accent mb-6" />
                  <p className="text-lg leading-relaxed mb-6 font-serif italic">"{testimonial.quote}"</p>
                  <div className="flex items-center gap-4">
                    {testimonial.avatarUrl ? (
                      <img src={testimonial.avatarUrl} alt={testimonial.name} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center font-bold text-accent">
                        {testimonial.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold">{testimonial.name}</h4>
                      <p className="text-sm text-white/60">{testimonial.role || testimonial.category}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Upcoming Events */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">Upcoming Events</h2>
              <p className="text-muted-foreground">Join our community gatherings and workshops.</p>
            </div>
            <Link href="/events" className="hidden md:flex items-center text-primary font-medium hover:text-secondary">
              View All <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {eventsData?.data?.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/5 rounded-xl flex items-center justify-center mb-6 text-primary">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-primary mb-2 line-clamp-1">{event.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{event.description}</p>
                  <div className="space-y-2 text-sm font-medium">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span>{new Date(event.startDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Location:</span>
                      <span className="truncate max-w-[150px]">{event.location}</span>
                    </div>
                  </div>
                  <Link href={`/events/${event.id}`}>
                    <Button variant="outline" className="w-full mt-6">Learn More</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Contact & Newsletter */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            
            {/* Contact Form */}
            <div>
              <h2 className="text-3xl font-serif font-bold text-primary mb-4">Get in Touch</h2>
              <p className="text-muted-foreground mb-8">Have questions about our programs or want to get involved? Send us a message.</p>
              
              <Form {...contactForm}>
                <form onSubmit={contactForm.handleSubmit(onContactSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={contactForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={contactForm.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl><Input placeholder="john@example.com" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={contactForm.control} name="subject" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl><Input placeholder="How can I help?" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={contactForm.control} name="message" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl><Textarea placeholder="Your message..." className="min-h-[120px]" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" className="w-full bg-primary text-white">Send Message</Button>
                </form>
              </Form>
            </div>

            {/* Newsletter */}
            <div className="bg-primary rounded-3xl p-8 md:p-12 text-white flex flex-col justify-center">
              <h2 className="text-3xl font-serif font-bold mb-4 text-accent">Stay Connected</h2>
              <p className="text-white/80 mb-8 text-lg">Join our newsletter to receive updates on our impact, upcoming events, and opportunities to help.</p>
              
              <Form {...newsletterForm}>
                <form onSubmit={newsletterForm.handleSubmit(onNewsletterSubmit)} className="space-y-4">
                  <FormField control={newsletterForm.control} name="firstName" render={({ field }) => (
                    <FormItem>
                      <FormControl><Input placeholder="First Name (Optional)" className="bg-white/10 border-white/20 text-white placeholder:text-white/50" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={newsletterForm.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormControl><Input placeholder="Email Address" className="bg-white/10 border-white/20 text-white placeholder:text-white/50" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" className="w-full bg-accent text-primary font-bold hover:bg-accent/90">
                    Subscribe
                  </Button>
                </form>
              </Form>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
