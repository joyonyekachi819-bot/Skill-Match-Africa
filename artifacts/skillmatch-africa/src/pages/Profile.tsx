import { useParams, Link } from "wouter";
import { useGetUser, useListReviews, getGetUserQueryKey, getListReviewsQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { getStoredUser } from "@/lib/auth";
import { MapPin, Star, CheckCircle, Edit, ExternalLink, Briefcase, Award, MessageSquare } from "lucide-react";

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < Math.round(rating) ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30"}`}
        />
      ))}
    </div>
  );
}

export default function Profile() {
  const { userId } = useParams<{ userId: string }>();
  const currentUser = getStoredUser();
  const id = parseInt(userId ?? "1", 10);
  const isOwnProfile = currentUser?.id === id;

  const { data: user, isLoading } = useGetUser(id, { query: { enabled: !!id, queryKey: getGetUserQueryKey(id) } });
  const { data: reviews } = useListReviews({ userId: id }, { query: { queryKey: getListReviewsQueryKey({ userId: id }) } });

  if (isLoading) return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto"><Skeleton className="h-96 w-full" /></div>
    </AppLayout>
  );

  if (!user) return (
    <AppLayout>
      <div className="p-8 text-center text-muted-foreground">User not found</div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <div className="p-8 max-w-4xl mx-auto">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <Avatar className="w-20 h-20">
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                  {user.fullName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h1 className="text-xl font-bold" data-testid="text-profile-name">{user.fullName}</h1>
                      {user.isVerified && (
                        <span className="flex items-center gap-1 text-xs text-primary font-medium">
                          <CheckCircle className="w-4 h-4" /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground capitalize mb-2">{user.accountType.replace("_", " ")}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{user.country}{user.location ? `, ${user.location}` : ""}</span>
                      {user.avgRating && (
                        <span className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          {user.avgRating.toFixed(1)} ({user.totalReviews} reviews)
                        </span>
                      )}
                      {user.isAvailable && <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">Available for work</Badge>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {isOwnProfile ? (
                      <Link href="/profile/edit">
                        <Button variant="outline" size="sm" data-testid="button-edit-profile"><Edit className="w-4 h-4 mr-1.5" />Edit</Button>
                      </Link>
                    ) : (
                      <Link href="/messages">
                        <Button size="sm" className="bg-primary text-primary-foreground" data-testid="button-message"><MessageSquare className="w-4 h-4 mr-1.5" />Message</Button>
                      </Link>
                    )}
                    <Link href={`/passport/${user.id}`}>
                      <Button variant="outline" size="sm" data-testid="button-view-passport"><ExternalLink className="w-4 h-4 mr-1.5" />Passport</Button>
                    </Link>
                  </div>
                </div>
                {user.bio && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{user.bio}</p>}
                <div className="flex items-center gap-4 mt-4">
                  <div className="text-center">
                    <p className="text-lg font-bold text-primary">{user.skillScore}</p>
                    <p className="text-xs text-muted-foreground">Skill Score</p>
                  </div>
                  <div className="h-8 border-l border-border" />
                  <div className="text-center">
                    <p className="text-lg font-bold">{user.profileCompletion}%</p>
                    <p className="text-xs text-muted-foreground">Profile Complete</p>
                  </div>
                  <div className="h-8 border-l border-border" />
                  <div className="text-center">
                    <p className="text-lg font-bold">{user.totalReviews}</p>
                    <p className="text-xs text-muted-foreground">Reviews</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Skills */}
            {user.skills && user.skills.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2"><Award className="w-4 h-4 text-primary" /> Skills</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-2" data-testid="list-skills">
                    {user.skills.map((skill: { id: number; name: string; category: string; level: string }) => (
                      <span key={skill.id} className="px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium border border-primary/20">
                        {skill.name}
                        <span className="ml-1.5 text-xs opacity-60 capitalize">({skill.level})</span>
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Portfolio */}
            {user.portfolio && user.portfolio.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2"><Briefcase className="w-4 h-4 text-primary" /> Portfolio</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid sm:grid-cols-2 gap-3">
                    {user.portfolio.map((item: { id: number; title: string; description?: string; type: string; url?: string; tags: string[] }) => (
                      <Card key={item.id} className="border-border">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary" className="text-xs capitalize">{item.type}</Badge>
                          </div>
                          <p className="font-medium text-sm mb-1">{item.title}</p>
                          {item.description && <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p>}
                          {item.url && (
                            <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-2 flex items-center gap-1">
                              <ExternalLink className="w-3 h-3" /> View Project
                            </a>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reviews */}
            {reviews && reviews.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400" /> Reviews ({reviews.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  {reviews.map((review: { id: number; reviewerName: string; overallRating: number; comment?: string; communicationRating?: number; qualityRating?: number; createdAt: string }) => (
                    <div key={review.id} className="border-b border-border last:border-0 pb-4 last:pb-0" data-testid={`card-review-${review.id}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-medium text-sm">{review.reviewerName}</p>
                          <RatingStars rating={review.overallRating} />
                        </div>
                        <span className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</span>
                      </div>
                      {review.comment && <p className="text-sm text-muted-foreground">{review.comment}</p>}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-base">About</CardTitle></CardHeader>
              <CardContent className="pt-0 space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{user.country}{user.location ? `, ${user.location}` : ""}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className={`w-4 h-4 ${user.isVerified ? "text-primary" : "text-muted-foreground"}`} />
                  <span>{user.isVerified ? "Verified Professional" : "Not yet verified"}</span>
                </div>
              </CardContent>
            </Card>

            {!isOwnProfile && (
              <Card>
                <CardContent className="p-5 space-y-3">
                  <Link href="/messages">
                    <Button className="w-full bg-primary text-primary-foreground">Send Message</Button>
                  </Link>
                  <Link href={`/passport/${user.id}`}>
                    <Button className="w-full" variant="outline">View Skill Passport</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
