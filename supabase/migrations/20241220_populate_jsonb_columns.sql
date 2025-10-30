-- Script to populate selected_subjects, selected_topics, and selected_subtopics JSONB columns
-- Replace 'your_table_name' with the actual table name you're working with

-- Update selected_subjects with interview preparation subjects
UPDATE your_table_name 
SET selected_subjects = '[
  "Computer Science Fundamentals",
  "Data Structures and Algorithms", 
  "System Design",
  "Database Design",
  "Software Engineering",
  "Web Development",
  "Mobile Development",
  "DevOps and Cloud Computing",
  "Machine Learning and AI",
  "Cybersecurity",
  "Networking",
  "Operating Systems"
]'::jsonb
WHERE selected_subjects = '[]'::jsonb;

-- Update selected_topics with specific interview topics
UPDATE your_table_name 
SET selected_topics = '[
  "Arrays and Strings",
  "Linked Lists",
  "Trees and Graphs",
  "Dynamic Programming",
  "Sorting and Searching",
  "Hash Tables",
  "Stacks and Queues",
  "Binary Search",
  "Two Pointers",
  "Sliding Window",
  "Backtracking",
  "Greedy Algorithms",
  "Bit Manipulation",
  "Math and Number Theory",
  "String Algorithms"
]'::jsonb
WHERE selected_topics = '[]'::jsonb;

-- Update selected_subtopics with detailed subtopics
UPDATE your_table_name 
SET selected_subtopics = '[
  "Two Sum Problem",
  "Reverse Linked List",
  "Binary Tree Traversal",
  "Longest Common Subsequence",
  "Merge Sort",
  "Valid Anagram",
  "Valid Parentheses",
  "Binary Search Implementation",
  "Container With Most Water",
  "Maximum Subarray",
  "N-Queens Problem",
  "Activity Selection",
  "Single Number",
  "Prime Number Generation",
  "KMP Algorithm"
]'::jsonb
WHERE selected_subtopics = '[]'::jsonb;






