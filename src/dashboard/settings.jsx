{/*
  // dashboard/settings.jsx - Updated with Image Upload and LMS Account
import { useState, useRef } from "react";
import { useTheme } from "../context/ThemeContext";
import { useSettings } from "../context/SettingsContext";
import {
  FiMail,
  FiUser,
  FiGlobe,
  FiMoon,
  FiLock,
  FiCreditCard,
  FiClock,
  FiAward,
  FiRefreshCw,
  FiBell,
  FiChevronDown,
  FiChevronUp,
  FiEdit2,
  FiCheck,
  FiSave,
  FiTarget,
  FiShield,
  FiDownload,
  FiUpload,
  FiImage,
  FiTrash2,
  FiExternalLink,
  FiLink,
  FiUnlock,
  FiBookOpen,
  FiPlus
} from "react-icons/fi";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { settings, updateSetting, resetSettings, exportSettings, isDirty, saveSettings } = useSettings();
  
  const [expandedSection, setExpandedSection] = useState("account");
  const [saving, setSaving] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [lmsAccounts, setLmsAccounts] = useState([
    { id: 1, platform: "Canvas", connected: true, email: "peter@school.edu" },
    { id: 2, platform: "Moodle", connected: false, email: "" },
    { id: 3, platform: "Google Classroom", connected: true, email: "peter.josh@gmail.com" },
    { id: 4, platform: "Blackboard", connected: false, email: "" }
  ]);
  
  const fileInputRef = useRef(null);

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    saveSettings();
    setSaving(false);
  };

  const handleFileImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          Object.keys(imported).forEach(key => {
            updateSetting(key, imported[key]);
          });
          alert('Settings imported successfully!');
        } catch (error) {
          alert('Failed to import settings. Invalid file format.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert("Image size should be less than 5MB");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfileImage(event.target.result);
        updateSetting("profileImage", event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeProfileImage = () => {
    setProfileImage(null);
    updateSetting("profileImage", null);
  };

  const triggerImageUpload = () => {
    fileInputRef.current.click();
  };

  const toggleLMSAccount = (id) => {
    setLmsAccounts(lmsAccounts.map(account => 
      account.id === id 
        ? { ...account, connected: !account.connected }
        : account
    ));
  };

  const addNewLMSAccount = () => {
    const platform = prompt("Enter LMS platform name:");
    if (platform) {
      const email = prompt("Enter your email for this platform:");
      const newAccount = {
        id: lmsAccounts.length + 1,
        platform,
        connected: true,
        email: email || ""
      };
      setLmsAccounts([...lmsAccounts, newAccount]);
    }
  };

  const removeLMSAccount = (id) => {
    if (window.confirm("Are you sure you want to remove this LMS account?")) {
      setLmsAccounts(lmsAccounts.filter(account => account.id !== id));
    }
  };

  const profileColorOptions = [
    { value: "from-blue-500 to-blue-700", label: "Blue Gradient", color: "bg-gradient-to-r from-blue-500 to-blue-700" },
    { value: "from-purple-500 to-pink-500", label: "Purple-Pink", color: "bg-gradient-to-r from-purple-500 to-pink-500" },
    { value: "from-green-500 to-teal-500", label: "Green-Teal", color: "bg-gradient-to-r from-green-500 to-teal-500" },
    { value: "from-orange-500 to-red-500", label: "Orange-Red", color: "bg-gradient-to-r from-orange-500 to-red-500" },
    { value: "from-indigo-500 to-purple-500", label: "Indigo-Purple", color: "bg-gradient-to-r from-indigo-500 to-purple-500" }
  ];

  const sections = [
    {
      id: "account",
      title: "Account & Profile",
      icon: <FiUser />,
      items: [
        {
          label: "Profile Image",
          type: "image",
          description: "Upload your profile picture",
          action: triggerImageUpload
        },
        {
          label: "Profile Color",
          value: settings.profileColor || "from-blue-500 to-blue-700",
          type: "color-select",
          options: profileColorOptions,
          description: "Avatar background color",
          action: (value) => updateSetting("profileColor", value)
        },
        {
          label: "Email",
          value: settings.email,
          editable: true,
          action: () => {
            const newEmail = prompt("Enter new email:", settings.email);
            if (newEmail) updateSetting("email", newEmail);
          }
        },
        {
          label: "Display Name",
          value: settings.displayName,
          editable: true,
          description: "Name shown in dashboard",
          action: () => {
            const newName = prompt("Enter display name:", settings.displayName);
            if (newName) updateSetting("displayName", newName);
          }
        },
        {
          label: "Profile Initials",
          value: settings.profileInitials,
          editable: true,
          description: "Shown in your profile avatar (max 2 chars)",
          action: () => {
            const newInitials = prompt("Enter profile initials:", settings.profileInitials);
            if (newInitials && newInitials.length <= 2) {
              updateSetting("profileInitials", newInitials);
            }
          }
        },
        {
          label: "User Role",
          value: settings.userRole || "Student",
          editable: true,
          type: "select",
          options: ["Student", "Instructor", "Admin", "Parent", "Guest"],
          action: (value) => updateSetting("userRole", value)
        },
        {
          label: "Language",
          value: settings.language,
          editable: true,
          type: "select",
          options: ["English", "Spanish", "French", "German", "Chinese", "Japanese"],
          action: (value) => updateSetting("language", value)
        },
        {
          label: "Theme",
          value: theme === "dark" ? "Dark" : "Light",
          type: "toggle",
          description: "Toggle dark/light mode",
          action: toggleTheme
        },
        {
          label: "Privacy",
          value: settings.privacy,
          editable: true,
          type: "select",
          options: ["Public", "Private", "Friends Only"],
          action: (value) => updateSetting("privacy", value)
        }
      ]
    },
    {
      id: "lms",
      title: "LMS Accounts",
      icon: <FiBookOpen />,
      items: [
        {
          label: "Connected Accounts",
          type: "lms-list",
          description: "Link your Learning Management Systems",
          accounts: lmsAccounts
        }
      ]
    },
    {
      id: "study",
      title: "Study Settings",
      icon: <FiTarget />,
      items: [
        {
          label: "Daily Study Goal",
          value: `${settings.studyGoals?.daily || 2} hours`,
          editable: true,
          type: "number",
          description: "Daily target study hours",
          action: () => {
            const newGoal = prompt("Enter daily goal (hours):", settings.studyGoals?.daily || 2);
            if (newGoal && !isNaN(newGoal)) {
              updateSetting("studyGoals.daily", parseFloat(newGoal));
            }
          }
        },
        {
          label: "Weekly Study Goal",
          value: `${settings.studyGoals?.weekly || 14} hours`,
          editable: true,
          description: "Weekly target study hours",
          action: () => {
            const newGoal = prompt("Enter weekly goal (hours):", settings.studyGoals?.weekly || 14);
            if (newGoal && !isNaN(newGoal)) {
              updateSetting("studyGoals.weekly", parseFloat(newGoal));
            }
          }
        },
        {
          label: "Study Reminders",
          value: settings.reminderEnabled ? "Enabled" : "Disabled",
          type: "toggle",
          description: "Daily study reminders",
          action: () => updateSetting("reminderEnabled", !settings.reminderEnabled)
        },
        {
          label: "Notification Time",
          value: settings.studyGoals?.notificationTime || "09:00",
          editable: true,
          description: "Time for daily reminders",
          action: () => {
            const newTime = prompt("Enter notification time (HH:MM):", settings.studyGoals?.notificationTime || "09:00");
            if (newTime) updateSetting("studyGoals.notificationTime", newTime);
          }
        }
      ]
    },
    {
      id: "notifications",
      title: "Notifications",
      icon: <FiBell />,
      items: [
        {
          label: "Email Notifications",
          value: settings.notifications?.email ? "Enabled" : "Disabled",
          type: "toggle",
          action: () => updateSetting("notifications.email", !settings.notifications?.email)
        },
        {
          label: "Push Notifications",
          value: settings.notifications?.push ? "Enabled" : "Disabled",
          type: "toggle",
          action: () => updateSetting("notifications.push", !settings.notifications?.push)
        },
        {
          label: "SMS Notifications",
          value: settings.notifications?.sms ? "Enabled" : "Disabled",
          type: "toggle",
          action: () => updateSetting("notifications.sms", !settings.notifications?.sms)
        },
        {
          label: "Course Updates",
          value: settings.notifications?.courseUpdates ? "Enabled" : "Disabled",
          type: "toggle",
          action: () => updateSetting("notifications.courseUpdates", !settings.notifications?.courseUpdates)
        }
      ]
    },
    {
      id: "features",
      title: "Features",
      icon: <FiAward />,
      items: [
        {
          label: "Auto-generate Certificates",
          value: settings.certificateEnabled ? "Enabled" : "Disabled",
          type: "toggle",
          description: "Automatically generate course certificates",
          action: () => updateSetting("certificateEnabled", !settings.certificateEnabled)
        },
        {
          label: "Auto Update Content",
          value: settings.autoUpdate ? "Enabled" : "Disabled",
          type: "toggle",
          description: "Automatically update course materials",
          action: () => updateSetting("autoUpdate", !settings.autoUpdate)
        },
        {
          label: "Show Badges",
          value: settings.showBadges ? "Enabled" : "Disabled",
          type: "toggle",
          description: "Display achievement badges",
          action: () => updateSetting("showBadges", !settings.showBadges)
        },
        {
          label: "Show Streak",
          value: settings.showStreak ? "Enabled" : "Disabled",
          type: "toggle",
          description: "Display daily study streak",
          action: () => updateSetting("showStreak", !settings.showStreak)
        }
      ]
    },
    {
      id: "data",
      title: "Data Management",
      icon: <FiShield />,
      items: [
        {
          label: "Export Settings",
          value: "Download backup",
          type: "button",
          action: exportSettings
        },
        {
          label: "Import Settings",
          value: "Upload backup",
          type: "button",
          action: handleFileImport
        },
        {
          label: "Reset All Settings",
          value: "Restore defaults",
          type: "button",
          action: () => {
            if (window.confirm("Are you sure you want to reset all settings to default?")) {
              resetSettings();
            }
          }
        }
      ]
    }
  ];

  const renderItemContent = (item) => {
    switch (item.type) {
      case "image":
        return (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{item.label}</p>
              <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                {item.description}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {profileImage || settings.profileImage ? (
                <>
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-blue-500">
                    <img 
                      src={profileImage || settings.profileImage} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    onClick={removeProfileImage}
                    className={`p-2 rounded-full ${
                      theme === "dark" 
                        ? "bg-red-900/30 hover:bg-red-800 text-red-300" 
                        : "bg-red-100 hover:bg-red-200 text-red-600"
                    }`}
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  onClick={triggerImageUpload}
                  className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
                    theme === "dark" 
                      ? "bg-blue-600 hover:bg-blue-700 text-white" 
                      : "bg-blue-500 hover:bg-blue-600 text-white"
                  }`}
                >
                  <FiImage /> Upload
                </button>
              )}
            </div>
          </div>
        );

      case "color-select":
        return (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{item.label}</p>
              <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                {item.description}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={item.value}
                onChange={(e) => item.action(e.target.value)}
                className={`text-sm px-3 py-1.5 rounded-lg border ${
                  theme === "dark"
                    ? "bg-gray-700 border-gray-600 text-gray-200"
                    : "bg-white border-gray-300 text-gray-800"
                }`}
              >
                {item.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div className={`w-6 h-6 rounded-full ${item.value}`}></div>
            </div>
          </div>
        );

      case "lms-list":
        return (
          <div>
            <div className="flex justify-between items-center mb-3">
              <div>
                <p className="font-medium text-sm">{item.label}</p>
                <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                  {item.description}
                </p>
              </div>
              <button
                onClick={addNewLMSAccount}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-sm ${
                  theme === "dark" 
                    ? "bg-blue-600 hover:bg-blue-700 text-white" 
                    : "bg-blue-500 hover:bg-blue-600 text-white"
                }`}
              >
                <FiPlus /> Add Account
              </button>
            </div>
            
            <div className="space-y-3">
              {item.accounts.map((account) => (
                <div 
                  key={account.id}
                  className={`p-3 rounded-lg border ${
                    theme === "dark" 
                      ? "bg-gray-800 border-gray-700" 
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        account.connected
                          ? theme === "dark" ? "bg-green-900/30 text-green-300" : "bg-green-100 text-green-600"
                          : theme === "dark" ? "bg-gray-700 text-gray-400" : "bg-gray-100 text-gray-500"
                      }`}>
                        {account.connected ? <FiLink /> : <FiUnlock />}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{account.platform}</p>
                        {account.email && (
                          <p className={`text-xs ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                            {account.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleLMSAccount(account.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          account.connected
                            ? theme === "dark" ? "bg-green-600" : "bg-green-500"
                            : theme === "dark" ? "bg-gray-700" : "bg-gray-300"
                        }`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          account.connected ? 'translate-x-6' : 'translate-x-1'
                        }`} />
                      </button>
                      <button
                        onClick={() => removeLMSAccount(account.id)}
                        className={`p-1.5 rounded-lg ${
                          theme === "dark" 
                            ? "hover:bg-gray-700 text-gray-400" 
                            : "hover:bg-gray-200 text-gray-500"
                        }`}
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "toggle":
        return (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{item.label}</p>
              {item.description && (
                <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                  {item.description}
                </p>
              )}
            </div>
            <button
              onClick={item.action}
              className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                item.value === "Enabled"
                  ? theme === "dark" ? "bg-blue-600" : "bg-blue-500"
                  : theme === "dark" ? "bg-gray-700" : "bg-gray-300"
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                item.value === "Enabled" ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>
        );

      case "select":
        return (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{item.label}</p>
              {item.description && (
                <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                  {item.description}
                </p>
              )}
            </div>
            <select
              value={item.value}
              onChange={(e) => item.action(e.target.value)}
              className={`text-sm px-3 py-1.5 rounded-lg border ${
                theme === "dark"
                  ? "bg-gray-700 border-gray-600 text-gray-200"
                  : "bg-white border-gray-300 text-gray-800"
              }`}
            >
              {item.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        );

      case "button":
        return (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{item.label}</p>
              {item.description && (
                <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                  {item.description}
                </p>
              )}
            </div>
            <button
              onClick={item.action}
              className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 ${
                theme === "dark" 
                  ? "bg-blue-600 hover:bg-blue-700 text-white" 
                  : "bg-blue-500 hover:bg-blue-600 text-white"
              }`}
            >
              {item.value}
            </button>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">{item.label}</p>
              <p className={`text-sm mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                {item.value}
              </p>
              {item.description && (
                <p className={`text-xs mt-0.5 ${theme === "dark" ? "text-gray-400" : "text-gray-500"}`}>
                  {item.description}
                </p>
              )}
            </div>
            {item.editable && (
              <button
                onClick={item.action}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1 text-sm ${
                  theme === "dark"
                    ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                    : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                }`}
              >
                <FiEdit2 className="w-3 h-3" /> Edit
              </button>
            )}
          </div>
        );
    }
  };

  return (
    <div className={`flex-1 transition-all duration-300 p-4 md:p-6 ${
      theme === "dark" ? "text-gray-100" : "text-gray-800"
    }`}>
      / Hidden file input for image upload *
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageUpload}
        accept="image/*"
        className="hidden"
      />

      /// Header 
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Settings</h1>
          <p className={`mt-2 ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
            Manage your account settings and preferences
          </p>
        </div>
        
        <div className="flex gap-3">
          {isDirty && (
            <div className={`px-3 py-1.5 rounded-lg text-sm ${
              theme === "dark" ? "bg-yellow-900/30 text-yellow-300" : "bg-yellow-100 text-yellow-700"
            }`}>
              Unsaved changes
            </div>
          )}
          <button
            onClick={handleSave}
            disabled={!isDirty || saving}
            className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all ${
              isDirty
                ? theme === "dark" 
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "bg-blue-500 hover:bg-blue-600 text-white"
                : theme === "dark"
                  ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Saving...
              </>
            ) : (
              <>
                <FiSave /> Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      /// Settings Sections 
      <div className={`rounded-xl ${
        theme === "dark" ? "bg-gray-800/50" : "bg-white/50"
      } backdrop-blur-sm border ${
        theme === "dark" ? "border-gray-700" : "border-gray-200"
      } overflow-hidden`}>
        {sections.map((section) => (
          <div 
            key={section.id}
            className={`border-b ${
              theme === "dark" ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <button
              onClick={() => toggleSection(section.id)}
              className={`w-full flex items-center justify-between p-4 text-left transition-colors ${
                theme === "dark" 
                  ? "hover:bg-gray-700/50" 
                  : "hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  theme === "dark" 
                    ? "bg-blue-900/30 text-blue-400" 
                    : "bg-blue-100 text-blue-600"
                }`}>
                  {section.icon}
                </div>
                <div>
                  <h3 className="font-semibold">{section.title}</h3>
                  <p className={`text-sm ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}>
                    {section.items.length} setting{section.items.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className={`p-1 rounded-full ${
                theme === "dark" ? "bg-gray-700" : "bg-gray-100"
              }`}>
                {expandedSection === section.id ? (
                  <FiChevronUp className="text-lg" />
                ) : (
                  <FiChevronDown className="text-lg" />
                )}
              </div>
            </button>

            /// Expanded Content 
            {expandedSection === section.id && (
              <div className={`px-4 pb-4 ${
                theme === "dark" ? "bg-gray-800/30" : "bg-gray-50/50"
              }`}>
                {section.items.map((item, index) => (
                  <div 
                    key={index}
                    className={`py-3 ${
                      index !== section.items.length - 1 ? `border-b ${theme === "dark" ? "border-gray-700/50" : "border-gray-200"}` : ''
                    }`}
                  >
                    {renderItemContent(item)}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      /// Current Settings Summary 
      <div className={`mt-8 p-6 rounded-xl ${
        theme === "dark" ? "bg-gray-800/30 border-gray-700" : "bg-blue-50/50 border-blue-200"
      } border`}>
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <FiCheck /> Current Settings Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Name</p>
            <p className="font-medium">{settings.displayName}</p>
          </div>
          <div>
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Profile</p>
            <p className="font-medium">
              {settings.profileImage ? "Image Uploaded" : "Using Initials"}
            </p>
          </div>
          <div>
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Connected LMS</p>
            <p className="font-medium">
              {lmsAccounts.filter(a => a.connected).length} accounts
            </p>
          </div>
          <div>
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Study Goals</p>
            <p className="font-medium">{settings.studyGoals?.daily || 2}h daily, {settings.studyGoals?.weekly || 14}h weekly</p>
          </div>
          <div>
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Theme</p>
            <p className="font-medium">{theme === "dark" ? "Dark" : "Light"} Mode</p>
          </div>
          <div>
            <p className={`text-sm ${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>Auto-certificates</p>
            <p className="font-medium">{settings.certificateEnabled ? "Enabled" : "Disabled"}</p>
          </div>
        </div>
      </div>

      <div className={`mt-6 text-sm ${
        theme === "dark" ? "text-gray-400" : "text-gray-600"
      }`}>
        <p>Settings are automatically saved to your browser. Changes will reflect across the dashboard.</p>
      </div>
    </div>
  );
}
*/}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiSave, FiUser, FiBell, FiEye, FiMoon, FiGlobe, FiTarget } from 'react-icons/fi';

const Settings = () => {
  const { user, profile, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Form states
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    display_name: '',
    bio: '',
    language: 'en',
    timezone: 'UTC',
  });

  const [preferencesForm, setPreferencesForm] = useState({
    study_goals: { daily: 2, weekly: 14 },
    learning_preferences: {
      prefers_examples: true,
      prefers_visual: false,
      learning_pace: 'moderate',
    },
  });

  const [notificationForm, setNotificationForm] = useState({
    reminder_enabled: true,
    email_notifications: true,
  });

  // Initialize form data
  useEffect(() => {
    if (profile) {
      setProfileForm({
        first_name: profile.first_name || user?.first_name || '',
        last_name: profile.last_name || user?.last_name || '',
        display_name: profile.display_name || '',
        bio: profile.bio || '',
        language: profile.language || 'en',
        timezone: profile.timezone || 'UTC',
      });

      setPreferencesForm({
        study_goals: profile.study_goals || { daily: 2, weekly: 14 },
        learning_preferences: profile.learning_preferences || {
          prefers_examples: true,
          prefers_visual: false,
          learning_pace: 'moderate',
        },
      });

      setNotificationForm({
        reminder_enabled: profile.reminder_enabled !== false,
        email_notifications: profile.email_notifications !== false,
      });
    }
  }, [profile, user]);

  const handleSave = async (section) => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      let dataToUpdate = {};

      switch (section) {
        case 'profile':
          dataToUpdate = {
            user: {
              first_name: profileForm.first_name,
              last_name: profileForm.last_name,
            },
            display_name: profileForm.display_name,
            bio: profileForm.bio,
            language: profileForm.language,
            timezone: profileForm.timezone,
          };
          break;

        case 'preferences':
          dataToUpdate = {
            study_goals: preferencesForm.study_goals,
            learning_preferences: preferencesForm.learning_preferences,
          };
          break;

        case 'notifications':
          dataToUpdate = {
            reminder_enabled: notificationForm.reminder_enabled,
            email_notifications: notificationForm.email_notifications,
          };
          break;
      }

      const result = await updateProfile(dataToUpdate);

      if (result.success) {
        setMessage({ type: 'success', text: `${section.charAt(0).toUpperCase() + section.slice(1)} updated successfully!` });
        
        // Clear message after 3 seconds
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setMessage({ type: 'error', text: result.error || 'Update failed' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <FiUser /> },
    { id: 'preferences', label: 'Preferences', icon: <FiTarget /> },
    { id: 'notifications', label: 'Notifications', icon: <FiBell /> },
    { id: 'privacy', label: 'Privacy', icon: <FiEye /> },
    { id: 'appearance', label: 'Appearance', icon: <FiMoon /> },
    { id: 'language', label: 'Language', icon: <FiGlobe /> },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Message Alert */}
      {message.text && (
        <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'}`}>
          {message.text}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="lg:w-1/4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                >
                  {tab.icon}
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:w-3/4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <FiUser /> Profile Information
                </h2>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.first_name}
                        onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.last_name}
                        onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.display_name}
                      onChange={(e) => setProfileForm({ ...profileForm, display_name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="How you want to be displayed on the platform"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Bio
                    </label>
                    <textarea
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Tell us about yourself..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Language
                      </label>
                      <select
                        value={profileForm.language}
                        onChange={(e) => setProfileForm({ ...profileForm, language: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Timezone
                      </label>
                      <select
                        value={profileForm.timezone}
                        onChange={(e) => setProfileForm({ ...profileForm, timezone: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">Eastern Time</option>
                        <option value="America/Chicago">Central Time</option>
                        <option value="America/Denver">Mountain Time</option>
                        <option value="America/Los_Angeles">Pacific Time</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t dark:border-gray-700">
                    <button
                      onClick={() => handleSave('profile')}
                      disabled={loading}
                      className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
              <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <FiTarget /> Learning Preferences
                </h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Study Goals</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Daily Goal (hours)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="12"
                          value={preferencesForm.study_goals.daily}
                          onChange={(e) => setPreferencesForm({
                            ...preferencesForm,
                            study_goals: { ...preferencesForm.study_goals, daily: parseInt(e.target.value) || 2 }
                          })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Weekly Goal (hours)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="84"
                          value={preferencesForm.study_goals.weekly}
                          onChange={(e) => setPreferencesForm({
                            ...preferencesForm,
                            study_goals: { ...preferencesForm.study_goals, weekly: parseInt(e.target.value) || 14 }
                          })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-4">Learning Style</h3>
                    <div className="space-y-4">
                      <label className="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={preferencesForm.learning_preferences.prefers_examples}
                          onChange={(e) => setPreferencesForm({
                            ...preferencesForm,
                            learning_preferences: {
                              ...preferencesForm.learning_preferences,
                              prefers_examples: e.target.checked
                            }
                          })}
                          className="w-5 h-5 text-blue-500 rounded"
                        />
                        <div>
                          <p className="font-medium">Prefer practical examples</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Show more code examples and real-world applications
                          </p>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={preferencesForm.learning_preferences.prefers_visual}
                          onChange={(e) => setPreferencesForm({
                            ...preferencesForm,
                            learning_preferences: {
                              ...preferencesForm.learning_preferences,
                              prefers_visual: e.target.checked
                            }
                          })}
                          className="w-5 h-5 text-blue-500 rounded"
                        />
                        <div>
                          <p className="font-medium">Prefer visual explanations</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Include diagrams, charts, and visual aids in explanations
                          </p>
                        </div>
                      </label>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Learning Pace
                        </label>
                        <select
                          value={preferencesForm.learning_preferences.learning_pace}
                          onChange={(e) => setPreferencesForm({
                            ...preferencesForm,
                            learning_preferences: {
                              ...preferencesForm.learning_preferences,
                              learning_pace: e.target.value
                            }
                          })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="slow">Slow and steady</option>
                          <option value="moderate">Moderate</option>
                          <option value="fast">Fast-paced</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t dark:border-gray-700">
                    <button
                      onClick={() => handleSave('preferences')}
                      disabled={loading}
                      className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <FiSave /> {loading ? 'Saving...' : 'Save Preferences'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <FiBell /> Notification Settings
                </h2>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <label className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                      <div>
                        <p className="font-medium">Study Reminders</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Daily reminders to help you reach your study goals
                        </p>
                      </div>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={notificationForm.reminder_enabled}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            reminder_enabled: e.target.checked
                          })}
                          className="sr-only"
                        />
                        <div className={`w-12 h-6 rounded-full transition-colors ${notificationForm.reminder_enabled ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                          <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${notificationForm.reminder_enabled ? 'translate-x-7' : 'translate-x-1'} mt-0.5`} />
                        </div>
                      </div>
                    </label>

                    <label className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                      <div>
                        <p className="font-medium">Email Notifications</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Receive updates about new courses, achievements, and platform news
                        </p>
                      </div>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={notificationForm.email_notifications}
                          onChange={(e) => setNotificationForm({
                            ...notificationForm,
                            email_notifications: e.target.checked
                          })}
                          className="sr-only"
                        />
                        <div className={`w-12 h-6 rounded-full transition-colors ${notificationForm.email_notifications ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                          <div className={`w-5 h-5 rounded-full bg-white transform transition-transform ${notificationForm.email_notifications ? 'translate-x-7' : 'translate-x-1'} mt-0.5`} />
                        </div>
                      </div>
                    </label>
                  </div>

                  <div className="flex justify-end pt-4 border-t dark:border-gray-700">
                    <button
                      onClick={() => handleSave('notifications')}
                      disabled={loading}
                      className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                      <FiSave /> {loading ? 'Saving...' : 'Save Settings'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Privacy Tab */}
            {activeTab === 'privacy' && (
              <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <FiEye /> Privacy Settings
                </h2>
                <div className="space-y-6">
                  <p className="text-gray-600 dark:text-gray-400">
                    Privacy settings coming soon. This section will allow you to control your data visibility and sharing preferences.
                  </p>
                </div>
              </div>
            )}

            {/* Appearance Tab */}
            {activeTab === 'appearance' && (
              <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <FiMoon /> Appearance
                </h2>
                <div className="space-y-6">
                  <p className="text-gray-600 dark:text-gray-400">
                    Appearance settings are handled by the theme toggle in the dashboard header.
                  </p>
                </div>
              </div>
            )}

            {/* Language Tab */}
            {activeTab === 'language' && (
              <div>
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <FiGlobe /> Language & Region
                </h2>
                <div className="space-y-6">
                  <p className="text-gray-600 dark:text-gray-400">
                    Language settings are available in the Profile section.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;