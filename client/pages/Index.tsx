import { Link } from "react-router-dom";

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-secondary-light flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-secondary rounded-3xl flex items-center justify-center mx-auto mb-6">
            <span className="text-white font-bold text-4xl">AI</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-foreground mb-4">
            EduAI
          </h1>
          <p className="text-xl text-muted-foreground mb-2">
            Student AI Recommendation & Wellness Platform
          </p>
          <p className="text-base text-muted-foreground">
            Your personalized path to academic success and wellbeing
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-border">
            <div className="text-2xl mb-2">🤖</div>
            <div className="font-semibold text-foreground mb-1">AI Recommendations</div>
            <p className="text-xs text-muted-foreground">
              Get personalized career and course suggestions
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-border">
            <div className="text-2xl mb-2">📅</div>
            <div className="font-semibold text-foreground mb-1">Smart Schedule</div>
            <p className="text-xs text-muted-foreground">
              Personalized study plans optimized for your learning
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-border">
            <div className="text-2xl mb-2">😊</div>
            <div className="font-semibold text-foreground mb-1">Wellness Focus</div>
            <p className="text-xs text-muted-foreground">
              Monitor stress and get wellness recommendations
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-border">
            <div className="text-2xl mb-2">📊</div>
            <div className="font-semibold text-foreground mb-1">Analytics</div>
            <p className="text-xs text-muted-foreground">
              Track your progress and skill development
            </p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex gap-4 flex-col sm:flex-row mb-8">
          <Link
            to="/login"
            className="flex-1 py-4 bg-gradient-to-r from-primary to-secondary text-white font-bold rounded-lg hover:shadow-lg transition-all duration-300 transform hover:scale-105 text-center text-lg"
          >
            Student Login
          </Link>
          <Link
            to="/signup"
            className="flex-1 py-4 border-2 border-primary text-primary font-bold rounded-lg hover:bg-primary-light transition-all duration-300 text-center text-lg"
          >
            Create Account
          </Link>
        </div>

        <div className="text-center">
          <p className="text-muted-foreground mb-4">
            Administrator?
          </p>
          <Link
            to="/admin-login"
            className="text-primary font-semibold hover:text-primary-dark transition-colors"
          >
            Admin Login
          </Link>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-12">
          This is a simulation platform for educational purposes
        </p>
      </div>
    </div>
  );
}
