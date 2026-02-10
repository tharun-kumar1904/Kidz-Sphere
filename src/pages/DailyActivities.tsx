
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Calendar, Check, Loader2 } from "lucide-react";
import { generateDailyActivities } from "@/lib/api";

interface Activity {
  title: string;
  description: string;
  category: string;
}

const categoryEmoji: Record<string, string> = {
  creative: "🎨",
  physical: "🏃",
  educational: "📚",
  social: "🤝",
};

const DailyActivities = () => {
  const { toast } = useToast();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [completedActivities, setCompletedActivities] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadActivities = async () => {
    setIsLoading(true);
    try {
      const data = await generateDailyActivities(5, 7);
      setActivities(data.activities);
      setCompletedActivities([]);
      toast({ title: "Activities Ready! 🎉", description: "Fresh daily activities just for you!" });
    } catch (error: any) {
      toast({ title: "Oops!", description: error.message || "Could not load activities.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  const completeActivity = (title: string) => {
    if (!completedActivities.includes(title)) {
      setCompletedActivities(prev => [...prev, title]);
      toast({ title: "Great job! Activity completed! 🌟", description: "You've earned a star!" });
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Daily Activities</h1>
            <p className="text-gray-600">AI-generated fun and educational activities for today!</p>
            <Button onClick={loadActivities} disabled={isLoading} variant="outline" className="mt-3 border-kidz-primary">
              {isLoading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
              {isLoading ? "Loading..." : "🔄 Get New Activities"}
            </Button>
          </header>

          {isLoading && activities.length === 0 ? (
            <div className="text-center py-16">
              <Loader2 className="h-10 w-10 animate-spin text-kidz-primary mx-auto mb-4" />
              <p className="text-lg text-gray-600">AI is creating today's activities...</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {activities.map((activity, index) => (
                <div key={index} className="kidz-card border-kidz-primary">
                  <div className="flex items-center mb-4">
                    <div className="bg-kidz-light p-3 rounded-full">
                      <Calendar className="h-6 w-6 text-kidz-dark" />
                    </div>
                    <h3 className="text-xl font-bold ml-3">
                      {categoryEmoji[activity.category] || "✨"} {activity.title}
                    </h3>
                    <span className="ml-auto text-xs bg-kidz-light px-2 py-1 rounded-full capitalize">{activity.category}</span>
                  </div>

                  <div className="bg-kidz-light/50 rounded-lg p-4 mb-4 border border-kidz-light">
                    <p className="text-lg">{activity.description}</p>
                  </div>

                  <Button
                    onClick={() => completeActivity(activity.title)}
                    className={`w-full ${completedActivities.includes(activity.title) ? "bg-green-500 hover:bg-green-600" : "bg-kidz-primary hover:bg-kidz-dark"}`}
                  >
                    {completedActivities.includes(activity.title) ? (<><Check className="mr-2 h-4 w-4" /> Completed</>) : "Mark as Done"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DailyActivities;
