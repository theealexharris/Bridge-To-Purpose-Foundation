import React from "react";
import { useRoute } from "wouter";
import { useGetResource, useToggleFavoriteResource, getGetResourceQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bookmark, MapPin, Phone, Globe, Mail, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function ResourceDetail() {
  const [match, params] = useRoute("/resources/:id");
  const id = match && params?.id ? parseInt(params.id, 10) : 0;
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: resource, isLoading } = useGetResource(id, {
    query: { enabled: !!id }
  });
  
  const toggleFavoriteMutation = useToggleFavoriteResource();

  if (isLoading) return <div className="container mx-auto p-4 py-8 max-w-4xl"><Skeleton className="h-[400px] w-full" /></div>;
  if (!resource) return <div className="container mx-auto p-4 py-8">Resource not found.</div>;

  const handleToggleFavorite = () => {
    toggleFavoriteMutation.mutate({ id }, {
      onSuccess: (res) => {
        toast({ title: res.isFavorited ? "Saved" : "Removed" });
        queryClient.invalidateQueries({ queryKey: getGetResourceQueryKey(id) });
      }
    });
  };

  return (
    <div className="container mx-auto p-4 py-12 max-w-4xl space-y-8">
      <Link href="/resources" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Resources
      </Link>
      
      <div className="flex flex-col md:flex-row justify-between items-start gap-6">
        <div>
          <Badge className="mb-4 capitalize bg-secondary">{resource.category}</Badge>
          <h1 className="text-4xl font-serif font-bold text-primary mb-4">{resource.title}</h1>
          <div className="flex flex-wrap gap-2">
            {resource.tags?.map((tag) => (
              <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
          </div>
        </div>
        <Button 
          variant={resource.isFavorited ? "secondary" : "outline"} 
          className="shrink-0"
          onClick={handleToggleFavorite}
          disabled={toggleFavoriteMutation.isPending}
        >
          <Bookmark className={`w-4 h-4 mr-2 ${resource.isFavorited ? "fill-current" : ""}`} />
          {resource.isFavorited ? "Saved" : "Save Resource"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-primary mb-4">About this resource</h2>
              <div className="prose prose-sm md:prose-base max-w-none text-foreground/80 leading-relaxed whitespace-pre-wrap">
                {resource.description}
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card className="bg-primary text-primary-foreground border-none">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-bold text-lg mb-4">Contact Information</h3>
              {resource.address && (
                <div className="flex gap-3">
                  <MapPin className="w-5 h-5 shrink-0 text-accent" />
                  <span className="text-sm">{resource.address}</span>
                </div>
              )}
              {resource.phone && (
                <div className="flex gap-3">
                  <Phone className="w-5 h-5 shrink-0 text-accent" />
                  <a href={`tel:${resource.phone}`} className="text-sm hover:underline">{resource.phone}</a>
                </div>
              )}
              {resource.email && (
                <div className="flex gap-3">
                  <Mail className="w-5 h-5 shrink-0 text-accent" />
                  <a href={`mailto:${resource.email}`} className="text-sm hover:underline">{resource.email}</a>
                </div>
              )}
              {resource.website && (
                <div className="flex gap-3 pt-4 border-t border-white/20">
                  <Globe className="w-5 h-5 shrink-0 text-accent" />
                  <a href={resource.website} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline font-bold text-accent">Visit Website</a>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
