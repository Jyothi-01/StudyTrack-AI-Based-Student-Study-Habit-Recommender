import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StudentNav from "@/components/StudentNav";

export default function StudentDashboard() {
  const [userName, setUserName] = useState("Student");

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    if (storedName) {
      setUserName(storedName);
    }
  }, []);

  const cards = [
    {
      title: "Profile Setup",
      description: "Complete your academic profile and interests",
      icon: "👤",
      href: "/student-details",
      color: "from-blue-400 to-blue-600",
    },
    {
      title: "AI Recommendations",
      description: "Get personalized career and course recommendations",
      icon: "🤖",
      href: "/ai-recommendations",
      color: "from-purple-400 to-purple-600",
    },
    {
      title: "Schedule & Habits",
      description: "View your personalized study schedule",
      icon: "📅",
      href: "/schedule-habits",
      color: "from-green-400 to-green-600",
    },
    {
      title: "Wellness Check",
      description: "Monitor your stress levels and wellbeing",
      icon: "😊",
      href: "/stress-checkup",
      color: "from-pink-400 to-pink-600",
    },
    {
      title: "Analytics",
      description: "View your progress and skill analysis",
      icon: "📊",
      href: "/student-analysis",
      color: "from-orange-400 to-orange-600",
    },
    {
      title: "Personalized Feedback",
      description: "Share your experience and suggestions",
      icon: "💬",
      href: "/feedback",
      color: "from-teal-400 to-teal-600",
    },
    {
      title: "Rate Website",
      description: "Quickly rate your experience",
      icon: "⭐",
      href: "/feedback/rate",
      color: "from-yellow-400 to-yellow-600",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <StudentNav />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary to-secondary rounded-2xl text-white p-8 sm:p-12 mb-12 shadow-lg">
          <h1 className="text-4xl sm:text-5xl font-bold mb-2">Welcome back, {userName}!</h1>
          <p className="text-lg text-white/90 mb-6">
            Your personalized AI-powered learning platform is ready to guide your academic journey
          </p>
          <div className="flex gap-4 flex-wrap">
            <Link
              to="/schedule-habits"
              className="px-6 py-3 bg-white text-primary font-semibold rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105 inline-block"
            >
              Start Your Day
            </Link>
            <Link
              to="/student-analysis"
              className="px-6 py-3 bg-white/20 border border-white/50 text-white font-semibold rounded-lg hover:bg-white/30 transition-all duration-300 inline-block"
            >
              View Progress
            </Link>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border">
            <div className="text-3xl font-bold text-primary mb-2">4</div>
            <div className="text-sm text-muted-foreground">Recommendations Received</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border">
            <div className="text-3xl font-bold text-secondary mb-2">8.5</div>
            <div className="text-sm text-muted-foreground">Average AI Match Score</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border">
            <div className="text-3xl font-bold text-accent mb-2">6</div>
            <div className="text-sm text-muted-foreground">Skills to Practice</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-border">
            <div className="text-3xl font-bold text-success mb-2">85%</div>
            <div className="text-sm text-muted-foreground">Wellness Score</div>
          </div>
        </div>

        {/* Features Grid */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8">
            Explore Your Dashboard
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((card) => (
              <Link
                key={card.href}
                to={card.href}
                className="group bg-white rounded-xl shadow-sm border border-border hover:shadow-lg transition-all duration-300 transform hover:scale-105 overflow-hidden"
              >
                <div className={`h-24 bg-gradient-to-r ${card.color} p-4 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform duration-300`}>
                  {card.icon}
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-foreground mb-2">
                    {card.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {card.description}
                  </p>
                  <div className="text-primary font-semibold text-sm group-hover:translate-x-2 transition-transform duration-300">
                    Explore →
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-12 bg-primary-light rounded-2xl p-8">
          <h3 className="text-xl font-bold text-foreground mb-6">Quick Tips</h3>
          <ul className="space-y-3 text-sm text-foreground">
            <li className="flex gap-3">
              <span className="text-primary font-bold">→</span>
              <span>Complete your profile to get better recommendations</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary font-bold">→</span>
              <span>Check your stress levels regularly for optimal wellness</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary font-bold">→</span>
              <span>Follow your personalized schedule for best results</span>
            </li>
            <li className="flex gap-3">
              <span className="text-primary font-bold">→</span>
              <span>Share your feedback to help us improve the platform</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
