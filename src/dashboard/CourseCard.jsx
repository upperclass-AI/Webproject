import React from 'react';
import { FiBook, FiLock, FiCheckCircle, FiClock } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const CourseCard = ({ course, enrolled = false, progress = 0 }) => {
  const navigate = useNavigate();
  
  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300';
      case 'intermediate': return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-300';
      case 'advanced': return 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const handleCardClick = () => {
    if (enrolled) {
      navigate(`/course/${course.id}`);
    } else {
      navigate(`/courses/${course.id}`);
    }
  };

  return (
    <div 
      className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900">
            <FiBook className="text-blue-600 dark:text-blue-300 text-xl" />
          </div>
          <div>
            <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(course.difficulty)}`}>
              {course.difficulty}
            </span>
          </div>
        </div>
        {!enrolled && course.is_ai_generated && (
          <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300">
            AI Tutor
          </span>
        )}
      </div>

      <h3 className="font-bold text-lg mb-2 line-clamp-2">{course.title}</h3>
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
        {course.short_description || course.description}
      </p>

      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
        <div className="flex items-center gap-1">
          <FiClock className="text-sm" />
          <span>{course.estimated_hours || 10}h</span>
        </div>
        <div className="flex items-center gap-1">
          <FiBook className="text-sm" />
          <span>{course.lessons_count || 0} lessons</span>
        </div>
      </div>

      {enrolled ? (
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-3">
            {progress === 100 ? (
              <button className="text-sm text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                <FiCheckCircle /> Completed
              </button>
            ) : (
              <button className="text-sm text-blue-600 dark:text-blue-400 font-medium">
                Continue Learning →
              </button>
            )}
          </div>
        </div>
      ) : (
        <button className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors">
          Enroll Now
        </button>
      )}
    </div>
  );
};

export default CourseCard;