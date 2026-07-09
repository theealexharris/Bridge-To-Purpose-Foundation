import React, { useState } from "react";
import { Link } from "wouter";
import { useListResources, useGetResourceStats, useToggleFavoriteResource, getListResourcesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, Search, MapPin, Phone, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Resources() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: resourcesResponse, isLoading } = useListResources({
    search: search || undefined,
    category
  });
  
  const { data: stats } = useGetResourceStats();
  const toggleFavoriteMutation = useToggleFavoriteResource();

  const handleToggleFavorite = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavoriteMutation.mutate({ id }, {
      onSuccess: (res) => {
        toast({ title: res.isFavorited ? "Saved to your resources" : "Removed from saved resources" });
        queryClient.invalidateQueries({ queryKey: getListResourcesQueryKey() });
      }
    });
  };

  return (
    <div className="container mx-auto p-4 py-12 flex flex-col md:flex-row gap-8">
      {/* Sidebar Filters */}
      <div className="w-full md:w-64 shrink-0 space-y-6">
        <div>
          <h2 className="text-lg font-bold font-serif text-primary mb-4">Categories</h2>
          <div className="space-y-1">
            <Button
              variant={!category ? "secondary" : "ghost"}
              className="w-full justify-start"
              onClick={() => setCategory(undefined)}
            >
              All Resources
            </Button>
            {stats?.map((stat) => (
              <Button
                key={stat.category}
                variant={category === stat.category ? "secondary" : "ghost"}
                className="w-full justify-start capitalize"
                onClick={() => setCategory(stat.category)}
              >
                <div className="flex justify-between w-full items-center">
                  <span>{stat.category}</span>
                  <Badge variant="secondary" className="ml-2 text-xs">{stat.count}</Badge>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 space-y-6">
        <div className="flex flex-col md:flex-row justify-between gap-4 items-center">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary">Resource Directory</h1>
            <p className="text-muted-foreground">Find support programs, housing, and opportunities.</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search resources..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4">
            {[1,2,3].map(i => <Card key={i} className="h-40 animate-pulse bg-muted" />)}
          </div>
        ) : resourcesResponse?.data.length === 0 ? (
          <div className="text-center py-12 border rounded-lg bg-card">
            <h3 className="text-lg font-medium text-primary">No resources found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {resourcesResponse?.data.map((resource) => (
              <Card key={resource.id} className="group hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="capitalize">{resource.category}</Badge>
                      </div>
                      <Link href={`/resources/${resource.id}`}>
                        <h3 className="text-xl font-bold text-primary group-hover:text-secondary mb-2">{resource.title}</h3>
                      </Link>
                      <p className="text-muted-foreground line-clamp-2 text-sm mb-4">{resource.description}</p>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        {resource.address && (
                          <div className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {resource.address}</div>
                        )}
                        {resource.phone && (
                          <div className="flex items-center gap-1"><Phone className="h-4 w-4" /> {resource.phone}</div>
                        )}
                        {resource.website && (
                          <div className="flex items-center gap-1"><Globe className="h-4 w-4" /> Website</div>
                        )}
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={(e) => handleToggleFavorite(resource.id, e)}
                      className={resource.isFavorited ? "text-accent hover:text-accent/80" : "text-muted-foreground"}
                    >
                      <Bookmark className={`h-6 w-6 ${resource.isFavorited ? "fill-current" : ""}`} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
