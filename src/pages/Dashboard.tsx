
import { useState, useEffect } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Star, BookOpen, Brain, Image, Loader2, Calendar, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { generateDailyActivities, generateStory } from "@/lib/api";

const Dashboard = () => {
  const { toast } = useToast();
  const [activities, setActivities] = useState<{ title: string; description: string; category: string }[]>([]);
  const [featuredStory, setFeaturedStory] = useState<{ title: string; content: string } | null>(null);
  const [isLoadingActivities, setIsLoadingActivities] = useState(true);
  const [isLoadingStory, setIsLoadingStory] = useState(false);

  const userName = localStorage.getItem("currentUser") || "Explorer";

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    setIsLoadingActivities(true);
    try {
      const data = await generateDailyActivities(3, 7);
      setActivities(data.activities || []);
    } catch {
      setActivities([
        { title: "Creative Drawing", description: "Draw something amazing today! 🎨", category: "creative" },
        { title: "Story Time", description: "Read a magical AI story! 📚", category: "educational" },
        { title: "Math Challenge", description: "Test your skills with a quiz! 🧠", category: "educational" },
      ]);
    } finally {
      setIsLoadingActivities(false);
    }
  };

  const loadFeaturedStory = async () => {
    setIsLoadingStory(true);
    try {
      const data = await generateStory(7);
      setFeaturedStory(data.story);
    } catch {
      toast({ title: "Story unavailable", description: "Visit the Stories page for more!", variant: "destructive" });
    } finally {
      setIsLoadingStory(false);
    }
  };

  const quickLinks = [
    { title: "Story Time", icon: BookOpen, path: "/stories", color: "bg-purple-100 text-purple-600" },
    { title: "Math Quiz", icon: Brain, path: "/games", color: "bg-blue-100 text-blue-600" },
    { title: "Text to Image", icon: Image, path: "/text-to-image", color: "bg-pink-100 text-pink-600" },
    { title: "Adventures", icon: Star, path: "/adventures", color: "bg-amber-100 text-amber-600" },
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          {/* Welcome Header */}
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {userName}! 🌟
            </h1>
            <p className="text-gray-600">What would you like to explore today?</p>
          </header>

          {/* Quick Links */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {quickLinks.map(({ title, icon: Icon, path, color }) => (
              <Link to={path} key={path} className="kidz-card border-kidz-primary hover:shadow-lg transition-all duration-200 group">
                <div className={`p-3 rounded-full ${color} w-fit mb-3`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold group-hover:text-kidz-primary">{title}</h3>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Activities */}
            <div className="kidz-card border-kidz-secondary">
              <div className="flex items-center mb-4">
                <Calendar className="h-6 w-6 text-kidz-primary mr-2" />
                <h2 className="text-xl font-bold">Today's Activities</h2>
              </div>

              {isLoadingActivities ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-kidz-primary mx-auto mb-2" />
                  <p className="text-gray-500">Loading today's AI suggestions...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activities.map((activity, i) => (
                    <div key={i} className="bg-kidz-light/50 rounded-lg p-4 border border-kidz-light">
                      <p className="font-medium">{activity.title}</p>
                      <p className="text-sm text-gray-600">{activity.description}</p>
                    </div>
                  ))}
                  <Link to="/daily-activities" className="text-sm text-kidz-primary hover:underline block text-center mt-2">
                    See all activities →
                  </Link>
                </div>
              )}
            </div>

            {/* Featured Story */}
            <div className="kidz-card border-kidz-primary">
              <div className="flex items-center mb-4">
                <Sparkles className="h-6 w-6 text-kidz-primary mr-2" />
                <h2 className="text-xl font-bold">Quick Story</h2>
              </div>

              {isLoadingStory ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-kidz-primary mx-auto mb-2" />
                  <p className="text-gray-500">AI is writing a quick story...</p>
                </div>
              ) : featuredStory ? (
                <div className="bg-kidz-light/30 rounded-lg p-4">
                  <h4 className="font-bold mb-2">{featuredStory.title}</h4>
                  <p className="text-sm text-gray-700 line-clamp-5">{featuredStory.content}</p>
                  <Link to="/stories" className="text-sm text-kidz-primary hover:underline block mt-2">
                    Read more stories →
                  </Link>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                  <Button onClick={loadFeaturedStory} className="bg-kidz-primary hover:bg-kidz-dark">
                    <Sparkles className="mr-2 h-4 w-4" /> Generate a Quick Story
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
