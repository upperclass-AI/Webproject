import { FiPlusSquare } from "react-icons/fi";
import { FaBookOpen, FaChartArea, FaRocket, FaStarOfLife, FaUserFriends } from "react-icons/fa";
import ChatBot from "./ChatBot";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { useTheme } from "../context/ThemeContext";
import { useSettings } from "../context/SettingsContext";
import AITutorAssistant from '../components/AITutorAssistant';

const data = [
  { name: "Mon", time: 4 },
  { name: "Tue", time: 3 },
  { name: "Wed", time: 5 },
  { name: "Thu", time: 2 },
  { name: "Fri", time: 6 },
  { name: "Sat", time: 4 },
  { name: "Sun", time: 3 },
];

export default function Overview() {
  const { theme } = useTheme();
  const { settings } = useSettings();
  
  const upcomingTasks = [
    { name: "AI Introduction", date: "Nov 16th, 8:00 AM" },
    { name: "Upperclass AI", date: "Nov 20th, 8:00 AM" },
    { name: "Prompt Crafting", date: "Dec 5th, 12:00 PM" },
  ];

  const courses = ["AI Introduction", "Prompt Crafting", "Machine Learning", "Deep Learning"];

  return (
    <div className={`w-full min-h-screen p-4 md:p-6 transition-colors duration-300 ${
      theme === "dark" ? "bg-gray-900" : "bg-blue-50"
    }`}>
      <main className="flex flex-col gap-6 md:gap-8">

        {/* FIRST ROW: HERO + PROFILE/TASKS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          {/* HERO CARD - Takes 2 columns on desktop, full width on mobile */}
          <div className="lg:col-span-2">
            <AITutorAssistant className={`rounded-xl w-full h-auto p-4 md:p-6 flex justify-between items-center animate-[fadeUp_.7s_ease] transition-colors duration-300 border border-blue-500/50 ${
              theme === "dark" 
                ? "bg-gray-800 border-gray-700" 
                : "bg-blue-100"
            }`} />
          </div>

          {/* RIGHT COLUMN: PROFILE, TASKS, MENTOR */}
          <div className="flex flex-col gap-4 md:gap-6">
            {/* PROFILE */}
            <div className={`shadow-sm border p-4 md:p-5 rounded-xl flex flex-col items-center animate-[fadeUp_.75s_ease] transition-colors duration-300 border border-blue-500/50 ${
              theme === "dark" 
                ? "bg-gray-800 border-gray-700" 
                : "bg-white border-blue-100"
            }`}>
              <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-r ${
                settings?.profileColor || "from-blue-500 to-blue-700"
              } text-white flex items-center justify-center font-bold shadow border border-blue-500/50`}>
                {settings?.profileInitials || settings?.displayName?.charAt(0) || settings?.username?.charAt(0) || "PJ"}
              </div>
              <p className={`mt-3 text-base md:text-lg font-semibold ${
                theme === "dark" ? "text-gray-100" : "text-gray-800"
              }`}>
                {settings?.displayName || settings?.username || "Peter Josh"}
              </p>
              <p className={`text-xs md:text-sm mt-1 ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}>
                {settings?.userRole || "Student"}
              </p>
            </div>

            {/* UPCOMING TASKS */}
            <div className={`p-4 md:p-5 rounded-xl shadow-sm border animate-[fadeUp_.8s_ease] transition-colors duration-300 border border-blue-500/50 ${
              theme === "dark" 
                ? "bg-gray-800 border-gray-700" 
                : "bg-white border-blue-100"
            }`}>
              <p className={`font-semibold mb-3 md:mb-4 text-sm md:text-base ${
                theme === "dark" ? "text-gray-100" : "text-gray-800"
              }`}>
                Upcoming Tasks
              </p>
              <div className="max-h-60 overflow-y-auto space-y-3">
                {upcomingTasks.map((task) => (
                  <div
                    key={task.name}
                    className={`flex justify-between items-center p-3 rounded-lg transition-colors duration-300 border border-blue-500/50 ${
                      theme === "dark" 
                        ? "bg-gray-700 hover:bg-gray-600" 
                        : "bg-blue-50 hover:bg-blue-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm transition-colors duration-300 border border-blue-500/50 ${
                        theme === "dark" 
                          ? "bg-gray-600 text-blue-400" 
                          : "bg-blue-50 text-blue-600"
                      }`}>
                        ●
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${
                          theme === "dark" ? "text-gray-200" : "text-gray-800"
                        }`}>
                          {task.name}
                        </p>
                        <p className={`text-xs mt-0.5 ${
                          theme === "dark" ? "text-gray-500" : "text-gray-400"
                        }`}>
                          {task.date}
                        </p>
                      </div>
                    </div>
                    <span className={`cursor-pointer ${
                      theme === "dark" ? "text-blue-400" : "text-blue-500"
                    }`}>
                      ...
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* MENTOR */}
            <div
              className={`p-4 md:p-5 rounded-xl shadow-sm border flex items-center gap-3 
              animate-[fadeUp_1s_ease] transition-colors duration-300 border border-blue-500/50 ${
                theme === "dark"
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-blue-100"
              }`}
            >
              <div
                className={`w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-colors duration-300 border border-blue-500/50 ${
                  theme === "dark"
                    ? "bg-blue-700 text-blue-300"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                <FaUserFriends className="w-5 h-5" />
              </div>

              <p
                className={`text-sm md:text-base font-medium ${
                  theme === "dark" ? "text-gray-200" : "text-gray-800"
                }`}
              >
                Connect with Mentor
              </p>
            </div>
          </div>
        </div>

        {/* SECOND ROW: PROGRESS, COURSES, CHATBOT - 3 columns on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {/* PROGRESS CIRCLE */}
          <div className={`p-5 md:p-6 rounded-xl shadow-sm border flex flex-col items-center animate-[fadeUp_1.1s_ease] transition-colors duration-300 border border-blue-500/50 ${
            theme === "dark" 
              ? "bg-gray-800 border-gray-700" 
              : "bg-white border-blue-100"
          }`}>
            <div className="w-28 md:w-32">
              <CircularProgressbar
                value={82}
                text={"82%"}
                strokeWidth={9}
                styles={buildStyles({
                  pathColor: theme === "dark" ? "#60a5fa" : "#1e40af",
                  textColor: theme === "dark" ? "#f3f4f6" : "#1e40af",
                  trailColor: theme === "dark" ? "#374151" : "#e5e7eb",
                })}
              />
            </div>
            <p className={`text-sm md:text-base mt-3 font-medium ${
              theme === "dark" ? "text-gray-300" : "text-gray-700"
            }`}>
              Overall Progress
            </p>
            <p className={`text-xs md:text-sm mt-1 ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
              You're doing great!
            </p>
          </div>

          {/* COURSES */}
          <div className={`p-5 md:p-6 rounded-xl shadow-sm border animate-[fadeUp_1.15s_ease] transition-colors duration-300 border border-blue-500/50 ${
            theme === "dark" 
              ? "bg-gray-800 border-gray-700" 
              : "bg-white border-blue-100"
          }`}>
            <p className={`font-semibold mb-4 md:mb-5 text-base md:text-lg ${
              theme === "dark" ? "text-gray-100" : "text-gray-800"
            }`}>
              Courses
            </p>
            <ul className="space-y-3 md:space-y-4">
              {courses.map((c) => (
                <li key={c} className="flex items-center gap-3 md:gap-4 text-sm md:text-base">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-300 border border-blue-500/50 ${
                    theme === "dark" 
                      ? "bg-gray-700 text-blue-400" 
                      : "bg-blue-50 text-blue-600"
                  }`}>
                    <FaBookOpen className="w-4 h-4" />
                  </div>
                  <span className={`font-medium ${theme === "dark" ? "text-gray-200" : "text-gray-800"}`}>
                    {c}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* CHATBOT */}
          <div className={`shadow-sm border rounded-xl animate-[fadeUp_.9s_ease] transition-colors duration-300 border border-blue-500/50 ${
            theme === "dark" 
              ? "border-gray-700" 
              : "border-blue-100"
          }`}>
            <ChatBot />
          </div>
        </div>

        {/* THIRD ROW: BAR CHART + BUTTON GRID - 2/3 split on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* BAR CHART - Takes 2 columns on desktop */}
          <div className={`lg:col-span-2 p-5 md:p-6 rounded-xl shadow-sm border animate-[fadeUp_1.2s_ease] transition-colors duration-300 border border-blue-500/50 ${
            theme === "dark" 
              ? "bg-gray-800 border-gray-700" 
              : "bg-white border-blue-100"
          }`}>
            <div className="flex justify-between items-center mb-4 md:mb-6">
              <p className={`text-base md:text-lg font-semibold ${
                theme === "dark" ? "text-gray-100" : "text-gray-800"
              }`}>
                Time Spent
              </p>
              <select className={`text-sm md:text-base px-3 py-2 rounded-lg transition-colors duration-300 border border-blue-500/50 ${
                theme === "dark" 
                  ? "bg-gray-700 text-gray-200 border-gray-600" 
                  : "bg-blue-50 text-gray-800 border-blue-200"
              }`}>
                <option>Week</option>
                <option>Month</option>
                <option>Year</option>
              </select>
            </div>
            <div className="w-full h-56 md:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    stroke={theme === "dark" ? "#4b5563" : "#e5e7eb"} 
                  />
                  <XAxis 
                    dataKey="name" 
                    stroke={theme === "dark" ? "#9ca3af" : "#6b7280"} 
                  />
                  <YAxis 
                    stroke={theme === "dark" ? "#9ca3af" : "#6b7280"} 
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#1f2937" : "#ffffff",
                      borderColor: theme === "dark" ? "#4b5563" : "#d1d5db",
                      color: theme === "dark" ? "#f3f4f6" : "#111827",
                      borderRadius: '8px',
                    }}
                  />
                  <Bar 
                    dataKey="time" 
                    radius={[4, 4, 0, 0]} 
                    fill={theme === "dark" ? "#3b82f6" : "#1e40af"} 
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* BUTTON GRID - Takes 1 column on desktop */}
          <div className={`p-5 md:p-6 rounded-xl shadow-sm border grid grid-cols-1 gap-3 md:gap-4 text-sm md:text-base animate-[fadeUp_1.25s_ease] transition-colors duration-300 border border-blue-500/50 ${
            theme === "dark" 
              ? "bg-gray-800 border-gray-700" 
              : "bg-white border-blue-100"
          }`}>
            {[
              { icon: <FaRocket className="w-4 h-4 md:w-5 md:h-5" />, text: "Start a Project" },
              { icon: <FaStarOfLife className="w-4 h-4 md:w-5 md:h-5" />, text: "Ongoing Courses" },
              { icon: <FiPlusSquare className="w-4 h-4 md:w-5 md:h-5" />, text: "New Courses" },
              { icon: <FaChartArea className="w-4 h-4 md:w-5 md:h-5" />, text: "View Performance" },
            ].map((btn, i) => (
              <button
                key={i}
                className={`flex items-center justify-center gap-3 font-medium py-3 md:py-4 px-4 rounded-lg transition-all duration-300 border border-blue-500/50 hover:scale-[1.02] active:scale-[0.98] ${
                  theme === "dark" 
                    ? "text-blue-400 hover:bg-gray-700" 
                    : "text-blue-600 hover:bg-blue-50"
                }`}
              >
                {btn.icon} 
                <span>{btn.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* LAST ROW: LATEST SCHEDULE - Full width */}
        <div className="animate-[fadeUp_1.3s_ease]">
          <div className={`h-16 md:h-20 rounded-xl shadow-sm border flex items-center justify-between px-5 md:px-6 transition-colors duration-300 border border-blue-500/50 ${
            theme === "dark" 
              ? "bg-gray-800 border-gray-700" 
              : "bg-white border-blue-100"
          }`}>
            <div>
              <p className={`text-base md:text-lg font-semibold ${
                theme === "dark" ? "text-gray-100" : "text-gray-800"
              }`}>
                Latest Schedule
              </p>
              <p className={`text-xs md:text-sm mt-0.5 ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}>
                Check your upcoming classes and events
              </p>
            </div>
            <button className={`text-sm md:text-base px-5 md:px-6 py-2 md:py-2.5 rounded-lg hover:bg-blue-700 transition-colors duration-300 border border-blue-500/50 ${
              theme === "dark" 
                ? "bg-blue-700 text-white hover:bg-blue-600" 
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}>
              View All
            </button>
          </div>
        </div>

      </main>
    </div>
  );
}