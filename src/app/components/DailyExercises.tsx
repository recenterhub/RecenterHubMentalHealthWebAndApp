import React, { useState } from 'react';
import { Check, Clock, Target, ChevronDown, ChevronUp } from 'lucide-react';

export function DailyExercises() {
  const [completedExercises, setCompletedExercises] = useState<number[]>([]);
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);

  const mentalExercises = [
    {
      id: 1,
      title: 'Mindfulness Meditation',
      duration: '10 min',
      difficulty: 'Easy',
      description: 'Practice focused breathing and present-moment awareness',
      category: 'Mental',
      benefits: 'Reduces anxiety, improves focus, and promotes emotional regulation',
      steps: [
        'Find a quiet, comfortable place to sit or lie down',
        'Close your eyes and take three deep breaths, inhaling through your nose and exhaling through your mouth',
        'Focus your attention on your natural breathing pattern without trying to change it',
        'Notice the sensation of air entering and leaving your nostrils',
        'When your mind wanders (and it will), gently acknowledge the thought and return focus to your breath',
        'Continue for 10 minutes, being kind to yourself when you get distracted',
        'Slowly open your eyes and notice how you feel',
      ],
    },
    {
      id: 2,
      title: 'Gratitude Journal',
      duration: '5 min',
      difficulty: 'Easy',
      description: 'Write down things you\'re grateful for to cultivate positive thinking',
      category: 'Mental',
      benefits: 'Improves mood, increases life satisfaction, and promotes positive thinking',
      steps: [
        'Get a notebook or open a notes app on your device',
        'Write today\'s date at the top',
        'List three specific things you\'re grateful for today',
        'For each item, write why you\'re grateful and how it makes you feel',
        'Be specific - instead of "my family," try "my sister calling to check on me"',
        'Read through your entries and notice the positive feelings',
        'Try to make this a daily habit, preferably at the same time each day',
      ],
    },
    {
      id: 3,
      title: 'Emotion Wheel Exercise',
      duration: '15 min',
      difficulty: 'Medium',
      description: 'Identify and understand your emotions using an emotion wheel',
      category: 'Mental',
      benefits: 'Improves emotional awareness and self-understanding',
      steps: [
        'Imagine an emotion wheel with basic emotions in the center (happy, sad, angry, fearful, surprised, disgusted)',
        'Ask yourself: "What am I feeling right now?"',
        'Identify the basic emotion category you\'re experiencing',
        'Get more specific - if you\'re "sad," are you disappointed, lonely, or hurt?',
        'Name the specific emotion out loud or write it down',
        'Notice where you feel this emotion in your body',
        'Journal about what triggered this emotion and what you need',
        'Practice self-compassion - all emotions are valid',
      ],
    },
    {
      id: 4,
      title: 'Cognitive Restructuring',
      duration: '20 min',
      difficulty: 'Medium',
      description: 'Challenge and reframe negative thought patterns',
      category: 'Mental',
      benefits: 'Reduces negative thinking and builds resilience',
      steps: [
        'Identify a negative thought you\'ve been having (e.g., "I\'m a failure")',
        'Write down the thought exactly as it appears in your mind',
        'Ask: "What evidence do I have that this thought is true?"',
        'Ask: "What evidence do I have that this thought is false?"',
        'Consider: "What would I tell a friend who had this thought?"',
        'Create a more balanced, realistic thought (e.g., "I\'m struggling right now, but I\'ve succeeded before")',
        'Write down this new thought and read it aloud',
        'Notice how you feel with this more balanced perspective',
      ],
    },
    {
      id: 5,
      title: 'Visualization for Calm',
      duration: '10 min',
      difficulty: 'Easy',
      description: 'Use guided imagery to create a peaceful mental space',
      category: 'Mental',
      benefits: 'Reduces stress, anxiety and promotes relaxation',
      steps: [
        'Sit or lie down in a comfortable position',
        'Close your eyes and take several deep breaths',
        'Imagine a peaceful place - a beach, forest, mountain, or any place you find calming',
        'Engage all five senses: What do you see, hear, smell, feel, and taste?',
        'Notice the details - colors, sounds, temperature, textures',
        'Spend 5-7 minutes exploring this peaceful place in your mind',
        'When ready, slowly return your awareness to the present',
        'Open your eyes and notice how you feel',
      ],
    },
  ];

  const physicalExercises = [
    {
      id: 6,
      title: 'Morning Stretching Routine',
      duration: '10 min',
      difficulty: 'Easy',
      description: 'Gentle full-body stretches to energize your day',
      category: 'Physical',
      benefits: 'Increases flexibility, energy, and improves circulation',
      steps: [
        'Stand with feet hip-width apart and arms at your sides',
        'Neck rolls: Slowly roll your head in a circle 5 times each direction',
        'Shoulder rolls: Roll shoulders backward 10 times, then forward 10 times',
        'Arm circles: Extend arms out and make large circles, 10 each direction',
        'Side bend: Reach one arm overhead and lean to the opposite side, hold 15 seconds each side',
        'Forward fold: Bend at hips and let upper body hang, hold 30 seconds',
        'Cat-cow stretch: On hands and knees, alternate arching and rounding your back 10 times',
        'Seated spinal twist: Sit and gently twist torso to each side, hold 20 seconds each',
      ],
    },
    {
      id: 7,
      title: 'Mindful Walking',
      duration: '20 min',
      difficulty: 'Easy',
      description: 'Take a meditative walk focusing on the present moment',
      category: 'Physical',
      benefits: 'Boosts endorphins, reduces stress, and improves mood',
      steps: [
        'Choose a safe walking route, preferably outdoors',
        'Start walking at a comfortable pace',
        'Focus on the sensation of your feet touching the ground',
        'Notice the rhythm of your steps and your breathing',
        'Observe your surroundings without judgment - sights, sounds, smells',
        'When your mind wanders, gently bring attention back to the walking',
        'Try to maintain this mindful awareness for the entire walk',
        'Notice how you feel before and after the walk',
      ],
    },
    {
      id: 8,
      title: 'Progressive Muscle Relaxation',
      duration: '15 min',
      difficulty: 'Easy',
      description: 'Systematically tense and release muscle groups to release tension',
      category: 'Physical',
      benefits: 'Releases physical tension and promotes deep relaxation',
      steps: [
        'Lie down in a comfortable position',
        'Take three deep, calming breaths',
        'Starting with your feet: Tense the muscles tightly for 5 seconds, then release completely',
        'Notice the difference between tension and relaxation',
        'Move to calves: Tense for 5 seconds, release',
        'Continue with thighs, buttocks, stomach, chest, hands, arms, shoulders, neck, and face',
        'For each muscle group, tense for 5 seconds, then release for 10-15 seconds',
        'Finish with three deep breaths and notice your overall relaxation',
      ],
    },
    {
      id: 9,
      title: 'Gentle Yoga Flow',
      duration: '15 min',
      difficulty: 'Medium',
      description: 'Simple yoga sequence for mind-body connection',
      category: 'Physical',
      benefits: 'Reduces stress, improves flexibility and body awareness',
      steps: [
        'Start in Mountain Pose: Stand tall with feet together, arms at sides',
        'Inhale, raise arms overhead (Upward Salute)',
        'Exhale, fold forward from hips (Forward Fold)',
        'Inhale, lift halfway with flat back',
        'Exhale, step back to Plank, lower to floor',
        'Inhale into Cobra: lift chest, shoulders back',
        'Exhale into Downward Dog: lift hips, form triangle',
        'Hold each pose for 5 breaths, repeat the sequence 3-5 times',
        'End in Child\'s Pose for 1 minute',
      ],
    },
    {
      id: 10,
      title: 'Deep Breathing Exercise',
      duration: '5 min',
      difficulty: 'Easy',
      description: '4-7-8 breathing technique for immediate calm',
      category: 'Physical',
      benefits: 'Quickly reduces anxiety and promotes relaxation',
      steps: [
        'Sit comfortably with your back straight',
        'Place one hand on your chest and one on your belly',
        'Inhale quietly through your nose for 4 counts',
        'Hold your breath for 7 counts',
        'Exhale completely through your mouth for 8 counts, making a whoosh sound',
        'This is one breath cycle. Complete 4 cycles',
        'Breathe normally for a minute, then repeat if desired',
        'Practice this 2-3 times daily for best results',
      ],
    },
  ];

  const toggleComplete = (id: number) => {
    if (completedExercises.includes(id)) {
      setCompletedExercises(completedExercises.filter(ex => ex !== id));
    } else {
      setCompletedExercises([...completedExercises, id]);
    }
  };

  const toggleExpanded = (id: number) => {
    setExpandedExercise(expandedExercise === id ? null : id);
  };

  const allExercises = [...mentalExercises, ...physicalExercises];
  const completionRate = Math.round((completedExercises.length / allExercises.length) * 100);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl text-gray-900 mb-2">Daily Exercises</h1>
        <p className="text-gray-600">
          Build healthy habits with guided mental and physical exercises
        </p>
      </div>

      {/* Progress Overview */}
      <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-xl p-6 text-white mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl mb-1">Today's Progress</h2>
            <p className="text-green-100">Keep up the great work!</p>
          </div>
          <div className="text-right">
            <div className="text-4xl mb-1">{completionRate}%</div>
            <div className="text-sm text-green-100">
              {completedExercises.length} of {allExercises.length} completed
            </div>
          </div>
        </div>
        <div className="w-full bg-green-400 rounded-full h-3">
          <div
            className="bg-white h-3 rounded-full transition-all"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Mental Health Exercises */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <span className="text-xl">🧠</span>
          </div>
          <div>
            <h2 className="text-xl text-gray-900">Mental Health Exercises</h2>
            <p className="text-sm text-gray-600">Strengthen your mental resilience</p>
          </div>
        </div>
        <div className="space-y-4">
          {mentalExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              completed={completedExercises.includes(exercise.id)}
              expanded={expandedExercise === exercise.id}
              onToggle={() => toggleComplete(exercise.id)}
              onExpand={() => toggleExpanded(exercise.id)}
            />
          ))}
        </div>
      </div>

      {/* Physical Exercises */}
      <div>
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <span className="text-xl">💪</span>
          </div>
          <div>
            <h2 className="text-xl text-gray-900">Physical Exercises</h2>
            <p className="text-sm text-gray-600">Move your body, lift your mood</p>
          </div>
        </div>
        <div className="space-y-4">
          {physicalExercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              completed={completedExercises.includes(exercise.id)}
              expanded={expandedExercise === exercise.id}
              onToggle={() => toggleComplete(exercise.id)}
              onExpand={() => toggleExpanded(exercise.id)}
            />
          ))}
        </div>
      </div>

      {/* Tips Section */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg text-gray-900 mb-3">💡 Exercise Tips</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <li className="flex items-start space-x-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Start small and build consistency. Even 5 minutes daily makes a difference.</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Combine mental and physical exercises for maximum benefit.</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Practice at the same time each day to build a routine.</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Listen to your body and mind - rest when needed.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

function ExerciseCard({ 
  exercise, 
  completed, 
  expanded,
  onToggle,
  onExpand
}: { 
  exercise: any; 
  completed: boolean;
  expanded: boolean;
  onToggle: () => void;
  onExpand: () => void;
}) {
  const difficultyColors = {
    Easy: 'bg-green-100 text-green-700',
    Medium: 'bg-yellow-100 text-yellow-700',
    Hard: 'bg-red-100 text-red-700',
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm border-2 p-6 transition-all ${
      completed ? 'border-green-500 bg-green-50' : 'border-gray-200'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-lg text-gray-900">{exercise.title}</h3>
            <button
              onClick={onToggle}
              className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                completed
                  ? 'bg-green-500 border-green-500'
                  : 'border-gray-300 hover:border-green-500'
              }`}
            >
              {completed && <Check className="w-4 h-4 text-white" />}
            </button>
          </div>
          <p className="text-sm text-gray-600 mb-3">{exercise.description}</p>
          
          <div className="flex items-center space-x-2 mb-3">
            <div className="flex items-center space-x-1 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{exercise.duration}</span>
            </div>
            <span className={`text-xs px-2 py-1 rounded ${difficultyColors[exercise.difficulty as keyof typeof difficultyColors]}`}>
              {exercise.difficulty}
            </span>
          </div>

          <div className="flex items-start space-x-2 bg-gray-50 rounded-lg p-3 mb-3">
            <Target className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-700"><strong>Benefits:</strong> {exercise.benefits}</p>
          </div>
        </div>
      </div>

      {/* Expandable Instructions */}
      <div>
        <button
          onClick={onExpand}
          className="w-full flex items-center justify-between px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors mb-3"
        >
          <span className="text-sm text-gray-700">
            {expanded ? 'Hide Instructions' : 'Show Step-by-Step Instructions'}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {expanded && (
          <div className="bg-indigo-50 rounded-lg p-4 mb-3">
            <h4 className="text-sm text-indigo-900 mb-3">Step-by-Step Guide:</h4>
            <ol className="space-y-2">
              {exercise.steps.map((step: string, idx: number) => (
                <li key={idx} className="flex items-start space-x-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs">
                    {idx + 1}
                  </span>
                  <span className="text-sm text-gray-700 pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      <button
        onClick={onToggle}
        className={`w-full py-3 rounded-lg transition-colors ${
          completed
            ? 'bg-green-500 text-white hover:bg-green-600'
            : 'bg-indigo-600 text-white hover:bg-indigo-700'
        }`}
      >
        {completed ? 'Completed ✓' : 'Mark as Complete'}
      </button>
    </div>
  );
}
