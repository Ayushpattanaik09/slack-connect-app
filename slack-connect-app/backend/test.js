console.log('Node.js is working!');
console.log('Current directory:', process.cwd());
console.log('Node version:', process.version);

// Test if we can require basic modules
try {
  const express = require('express');
  console.log('Express loaded successfully');
} catch (error) {
  console.error('Error loading Express:', error.message);
}

try {
  const dotenv = require('dotenv');
  dotenv.config();
  console.log('Dotenv loaded successfully');
  console.log('Environment variables loaded');
} catch (error) {
  console.error('Error loading dotenv:', error.message);
}
