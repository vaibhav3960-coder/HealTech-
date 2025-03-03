export const blogCategories = [
  { id: 'all', name: 'All Posts', icon: '📚' },
  { id: 'wellness', name: 'Wellness', icon: '🌿' },
  { id: 'nutrition', name: 'Nutrition', icon: '🥗' },
  { id: 'fitness', name: 'Fitness', icon: '💪' },
  { id: 'mental-health', name: 'Mental Health', icon: '🧠' },
  { id: 'medical', name: 'Medical Tips', icon: '⚕️' },
  { id: 'lifestyle', name: 'Lifestyle', icon: '🌟' }
];

export const blogPosts = [
  {
    id: 1,
    title: '10 Tips for a Healthy Heart',
    category: 'wellness',
    author: 'Dr. Sarah Johnson',
    authorRole: 'Cardiologist',
    authorImage: '/images/doctors/doctor1.jpg',
    date: '2024-01-15',
    readTime: '5 min read',
    image: '/images/blogs/heart-health.jpg',
    excerpt: 'Learn the essential tips for maintaining a healthy heart through diet, exercise, and lifestyle changes.',
    featured: true,
    content: 'Your heart is one of the most important organs...'
  },
  {
    id: 2,
    title: 'Understanding Mental Health in the Modern Age',
    category: 'mental-health',
    author: 'Dr. Michael Chen',
    authorRole: 'Psychiatrist',
    authorImage: '/images/doctors/doctor2.jpg',
    date: '2024-01-12',
    readTime: '8 min read',
    image: '/images/blogs/mental-health.jpg',
    excerpt: 'Explore the impact of modern lifestyle on mental health and learn coping strategies.',
    featured: true,
    content: 'Mental health has become increasingly important...'
  },
  // Add more blog posts...
];
