
import { useState, useEffect } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { BarChart3, Brain, BookOpen, Image, Star, RefreshCw, Loader2, Trophy, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getLearningInsights, getRecommendations, type AgentRecommendation } from "@/lib/api";

const Analytics = () => {
    const { toast } = useToast();
    const userId = localStorage.getItem("userEmail") || "";
    const userName = localStorage.getItem("currentUser") || "Explorer";

    const [insights, setInsights] = useState<any>(null);
    const [recommendations, setRecommendations] = useState<AgentRecommendation[]>([]);
    const [sessionSummary, setSessionSummary] = useState<Record<string, number>>({});
    const [topInterests, setTopInterests] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const [insightsRes, recsRes] = await Promise.all([
                getLearningInsights(userId).catch(() => ({ success: false, insights: { available: false } })),
                getRecommendations(userId).catch(() => ({ success: false, recommendations: [], summary: {}, topInterests: [] })),
            ]);

            setInsights(insightsRes.insights);
            setRecommendations(recsRes.recommendations || []);
            setSessionSummary(recsRes.summary || {});
            setTopInterests(recsRes.topInterests || []);
        } catch {
            toast({ title: "Could not load analytics", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { loadData(); }, []);

    const statCards = [
        { label: "Stories Read", value: insights?.storiesRead ?? sessionSummary.storiesGenerated ?? 0, icon: BookOpen, color: "bg-purple-100 text-purple-600" },
        { label: "Quizzes Done", value: insights?.quizzesCompleted ?? sessionSummary.quizzesTaken ?? 0, icon: Brain, color: "bg-blue-100 text-blue-600" },
        { label: "Images Created", value: sessionSummary.imagesGenerated ?? 0, icon: Image, color: "bg-pink-100 text-pink-600" },
        { label: "Letters Learned", value: insights?.lettersLearned ?? sessionSummary.lettersExplored ?? 0, icon: Star, color: "bg-amber-100 text-amber-600" },
    ];

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
            <DashboardSidebar />

            <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
                <div className="kidz-container">
                    <header className="mb-8 flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold mb-2 flex items-center">
                                <BarChart3 className="mr-2 h-8 w-8 text-kidz-primary" />
                                {userName}'s Learning Dashboard
                            </h1>
                            <p className="text-gray-600">Track your learning progress with AI insights!</p>
                        </div>
                        <Button onClick={loadData} variant="outline" disabled={isLoading} className="border-kidz-primary">
                            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} /> Refresh
                        </Button>
                    </header>

                    {isLoading ? (
                        <div className="text-center py-16">
                            <Loader2 className="h-10 w-10 animate-spin text-kidz-primary mx-auto mb-4" />
                            <p className="text-lg text-gray-600">Loading your learning analytics...</p>
                        </div>
                    ) : (
                        <>
                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                                {statCards.map(({ label, value, icon: Icon, color }) => (
                                    <div key={label} className="kidz-card border-kidz-primary text-center">
                                        <div className={`p-3 rounded-full ${color} w-fit mx-auto mb-3`}>
                                            <Icon className="h-6 w-6" />
                                        </div>
                                        <p className="text-3xl font-bold text-kidz-primary">{value}</p>
                                        <p className="text-sm text-gray-600">{label}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                                {/* Quiz Performance */}
                                {insights?.available && (
                                    <div className="kidz-card border-kidz-secondary">
                                        <div className="flex items-center mb-4">
                                            <Trophy className="h-6 w-6 text-amber-500 mr-2" />
                                            <h2 className="text-xl font-bold">Quiz Performance</h2>
                                        </div>
                                        <div className="text-center py-4">
                                            <p className="text-5xl font-bold text-kidz-primary mb-2">{insights.averageQuizScore || 0}%</p>
                                            <p className="text-gray-600">Average Quiz Score</p>
                                            <div className="w-full bg-gray-200 rounded-full h-3 mt-4">
                                                <div
                                                    className="bg-kidz-primary rounded-full h-3 transition-all duration-500"
                                                    style={{ width: `${insights.averageQuizScore || 0}%` }}
                                                />
                                            </div>
                                            <p className="text-sm text-gray-500 mt-2">{insights.strengths}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Alphabet Progress */}
                                {insights?.available && (
                                    <div className="kidz-card border-kidz-secondary">
                                        <div className="flex items-center mb-4">
                                            <Star className="h-6 w-6 text-amber-500 mr-2" />
                                            <h2 className="text-xl font-bold">Alphabet Progress</h2>
                                        </div>
                                        <div className="text-center py-4">
                                            <p className="text-5xl font-bold text-kidz-primary mb-2">{insights.lettersLearned || 0}/26</p>
                                            <p className="text-gray-600">Letters Explored</p>
                                            <div className="w-full bg-gray-200 rounded-full h-3 mt-4">
                                                <div
                                                    className="bg-green-500 rounded-full h-3 transition-all duration-500"
                                                    style={{ width: `${((insights.lettersLearned || 0) / 26) * 100}%` }}
                                                />
                                            </div>
                                            <p className="text-sm text-gray-500 mt-2">{insights.lettersRemaining} letters to go!</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* AI Recommendations */}
                            <div className="kidz-card border-kidz-primary mb-8">
                                <div className="flex items-center mb-4">
                                    <Lightbulb className="h-6 w-6 text-kidz-primary mr-2" />
                                    <h2 className="text-xl font-bold">AI Recommendations</h2>
                                </div>

                                {recommendations.length > 0 ? (
                                    <div className="space-y-3">
                                        {recommendations.map((rec, i) => (
                                            <div key={i} className={`p-4 rounded-lg border ${rec.type === "difficulty_increase" ? "bg-green-50 border-green-200" :
                                                    rec.type === "difficulty_decrease" ? "bg-amber-50 border-amber-200" :
                                                        rec.type === "engagement" ? "bg-blue-50 border-blue-200" :
                                                            "bg-kidz-light/50 border-kidz-light"
                                                }`}>
                                                <p className="text-lg">{rec.message}</p>
                                                <p className="text-xs text-gray-500 mt-1 capitalize">{rec.type.replace(/_/g, " ")}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-6">
                                        <p className="text-gray-500">Keep learning! AI recommendations will appear as you use more features. 🌟</p>
                                    </div>
                                )}
                            </div>

                            {/* Interests */}
                            {topInterests.length > 0 && (
                                <div className="kidz-card border-kidz-secondary">
                                    <h2 className="text-xl font-bold mb-4">Your Top Interests</h2>
                                    <div className="flex flex-wrap gap-3">
                                        {topInterests.map((interest, i) => (
                                            <span key={i} className="bg-kidz-primary text-white px-4 py-2 rounded-full text-sm font-medium capitalize">
                                                {interest}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Suggestion */}
                            {insights?.suggestion && (
                                <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200 text-center">
                                    <p className="text-lg text-green-700">💡 {insights.suggestion}</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Analytics;
