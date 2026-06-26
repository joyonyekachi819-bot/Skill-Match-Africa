import { useState } from "react";
import { Link } from "wouter";
import { useListUsers, getListUsersQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Star, CheckCircle, Users, Wifi } from "lucide-react";

export default function Marketplace() {
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("");
  const [available, setAvailable] = useState(false);

  const { data, isLoading } = useListUsers(
    { search: search || undefined, country: country || undefined, available: available ? "true" : undefined },
    { query: { queryKey: getListUsersQueryKey({ search: search || undefined, country: country || undefined }) } }
  );

  const users = data?.users ?? [];

  return (
    <AppLayout>
      <div className="p-8 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Talent Marketplace</h1>
          <p className="text-muted-foreground text-sm">Discover skilled professionals across Africa</p>
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-3 items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="pl-9"
                  placeholder="Search by name..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  data-testid="input-talent-search"
                />
              </div>
              <Input
                placeholder="Country..."
                value={country}
                onChange={e => setCountry(e.target.value)}
                className="w-full md:w-36"
                data-testid="input-country-filter"
              />
              <Button
                variant={available ? "default" : "outline"}
                size="sm"
                onClick={() => setAvailable(a => !a)}
                className={available ? "bg-primary text-primary-foreground" : ""}
                data-testid="button-available-filter"
              >
                <Wifi className="w-4 h-4 mr-1.5" />
                Available Now
              </Button>
            </div>
          </CardContent>
        </Card>

        {data && (
          <p className="text-sm text-muted-foreground mb-4">{data.total} professionals found</p>
        )}

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-36 w-full" /></CardContent></Card>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No talent found</p>
            <p className="text-sm mt-1">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(user => (
              <Link key={user.id} href={`/profile/${user.id}`}>
                <Card className="hover:shadow-md transition-all cursor-pointer hover:-translate-y-0.5 h-full" data-testid={`card-talent-${user.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-primary text-primary-foreground font-bold text-base">
                          {user.fullName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-sm truncate">{user.fullName}</p>
                          {user.isVerified && <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" />}
                        </div>
                        <p className="text-xs text-muted-foreground capitalize">{user.accountType.replace("_", " ")}</p>
                      </div>
                      {user.isAvailable && (
                        <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full border border-green-200 shrink-0">Available</span>
                      )}
                    </div>

                    {user.bio && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{user.bio}</p>
                    )}

                    <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{user.country}</span>
                      {user.avgRating && (
                        <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400 fill-amber-400" />{user.avgRating.toFixed(1)}</span>
                      )}
                      {user.skillScore > 0 && (
                        <span className="text-primary font-medium">Score: {user.skillScore}</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{user.totalReviews} reviews</span>
                      <Button size="sm" variant="outline" className="text-xs h-7">View Profile</Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
