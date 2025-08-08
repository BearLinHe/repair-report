// supabaseClient.js
const supabaseUrl = 'https://iwfyjcqatxhpqodsefww.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3ZnlqY3FhdHhocHFvZHNlZnd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1MTMyMDgsImV4cCI6MjA3MDA4OTIwOH0.rLImbwxsFgq-MqalE2TAuepw4Z0Ytp85ZN_SXmcCc0k';

// 创建全局 Supabase 客户端
window.supabase = window.supabase.createClient(supabaseUrl, supabaseKey);