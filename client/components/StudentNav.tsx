import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function StudentNav() {
  const [userName, setUserName] = useState("Student");

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    if (storedName) {
      // Capitalize first letter
      const capitalized = storedName.charAt(0).toUpperCase() + storedName.slice(1);
      setUserName(capitalized);
    }
  }, []);

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/student-dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <span className="font-bold text-lg text-foreground hidden sm:inline">
              EduAI
            </span>
          </Link>

          <div className="hidden md:flex gap-8">
            <Link
              to="/student-dashboard"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/student-details"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Profile
            </Link>
            <Link
              to="/ai-recommendations"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Recommendations
            </Link>
            <Link
              to="/schedule-habits"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Schedule
            </Link>
            <Link
              to="/stress-checkup"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Wellness
            </Link>
            <Link
              to="/student-analysis"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Analytics
            </Link>
            <Link
              to="/feedback"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Personalized Feedback
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-xs">
                  {userName.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-sm font-medium text-foreground hidden lg:inline">
                {userName}
              </span>
            </div>
            <Link
              to="/login"
              className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary-dark transition-colors"
            >
              Logout
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
