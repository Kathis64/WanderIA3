/**
 * WanderIA Database Module
 * 
 * Provides database operations for SQLite with password hashing.
 * In development, uses an in-memory store with bcrypt-compatible hashing.
 * 
 * For production with Django backend:
 * - Replace this with API calls to Django REST Framework
 * - Django will handle the actual SQLite/PostgreSQL database
 * - This module acts as the data access layer
 */

// Types
export interface User {
  id: string
  name: string
  email: string
  password_hash: string
  created_at: string
  updated_at: string
}

export interface UserPreferences {
  id: string
  user_id: string
  weight_climate: number
  weight_budget: number
  weight_interests: number
  weight_travel_style: number
  weight_continent: number
  weight_activities: number
  weight_food: number
  weight_accommodation: number
  weight_companion: number
}

export interface TestSession {
  id: string
  user_id: string
  started_at: string
  completed_at: string | null
  status: 'in_progress' | 'completed' | 'abandoned'
}

export interface TestAnswer {
  id: string
  session_id: string
  question_id: string
  answer_value: string
  answered_at: string
}

export interface Recommendation {
  id: string
  session_id: string
  destination_name: string
  destination_country: string
  match_percentage: number
  rank: number
  ai_reasoning: string | null
  created_at: string
}

// In-memory database store (simulates SQLite for development)
// In production, this will be replaced by actual database calls
const db = {
  users: new Map<string, User>(),
  preferences: new Map<string, UserPreferences>(),
  sessions: new Map<string, TestSession>(),
  answers: new Map<string, TestAnswer>(),
  recommendations: new Map<string, Recommendation>(),
}

// Simple hash function for demonstration
// In production with Django, use bcrypt on the backend
async function hashPassword(password: string): Promise<string> {
  // Create a SHA-256 hash with a salt prefix
  const salt = crypto.randomUUID().slice(0, 16)
  const encoder = new TextEncoder()
  const data = encoder.encode(salt + password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  return `sha256$${salt}$${hashHex}`
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const parts = hash.split('$')
  if (parts.length !== 3 || parts[0] !== 'sha256') {
    return false
  }
  const salt = parts[1]
  const storedHash = parts[2]
  
  const encoder = new TextEncoder()
  const data = encoder.encode(salt + password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const computedHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  
  return computedHash === storedHash
}

// User operations
export async function createUser(name: string, email: string, password: string): Promise<User | null> {
  if (db.users.has(email)) {
    return null // User already exists
  }
  
  const now = new Date().toISOString()
  const user: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password_hash: await hashPassword(password),
    created_at: now,
    updated_at: now,
  }
  
  db.users.set(email, user)
  
  // Create default preferences for the user
  const preferences: UserPreferences = {
    id: crypto.randomUUID(),
    user_id: user.id,
    weight_climate: 5,
    weight_budget: 5,
    weight_interests: 5,
    weight_travel_style: 5,
    weight_continent: 5,
    weight_activities: 5,
    weight_food: 5,
    weight_accommodation: 5,
    weight_companion: 5,
  }
  db.preferences.set(user.id, preferences)
  
  return user
}

export async function authenticateUser(email: string, password: string): Promise<User | null> {
  const user = db.users.get(email)
  if (!user) {
    return null
  }
  
  const isValid = await verifyPassword(password, user.password_hash)
  return isValid ? user : null
}

export function getUserById(id: string): User | null {
  for (const user of db.users.values()) {
    if (user.id === id) {
      return user
    }
  }
  return null
}

export function getUserByEmail(email: string): User | null {
  return db.users.get(email) || null
}

// Preferences operations
export function getUserPreferences(userId: string): UserPreferences | null {
  return db.preferences.get(userId) || null
}

export function updateUserPreferences(userId: string, updates: Partial<Omit<UserPreferences, 'id' | 'user_id'>>): UserPreferences | null {
  const existing = db.preferences.get(userId)
  if (!existing) {
    return null
  }
  
  const updated: UserPreferences = {
    ...existing,
    ...updates,
  }
  db.preferences.set(userId, updated)
  return updated
}

// Test session operations
export function createTestSession(userId: string): TestSession {
  const session: TestSession = {
    id: crypto.randomUUID(),
    user_id: userId,
    started_at: new Date().toISOString(),
    completed_at: null,
    status: 'in_progress',
  }
  db.sessions.set(session.id, session)
  return session
}

export function getTestSession(sessionId: string): TestSession | null {
  return db.sessions.get(sessionId) || null
}

export function completeTestSession(sessionId: string): TestSession | null {
  const session = db.sessions.get(sessionId)
  if (!session) return null
  
  session.completed_at = new Date().toISOString()
  session.status = 'completed'
  db.sessions.set(sessionId, session)
  return session
}

export function getUserTestSessions(userId: string): TestSession[] {
  const sessions: TestSession[] = []
  for (const session of db.sessions.values()) {
    if (session.user_id === userId) {
      sessions.push(session)
    }
  }
  return sessions.sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime())
}

// Test answer operations
export function saveTestAnswer(sessionId: string, questionId: string, answerValue: string | string[]): TestAnswer {
  const answer: TestAnswer = {
    id: crypto.randomUUID(),
    session_id: sessionId,
    question_id: questionId,
    answer_value: Array.isArray(answerValue) ? JSON.stringify(answerValue) : answerValue,
    answered_at: new Date().toISOString(),
  }
  db.answers.set(answer.id, answer)
  return answer
}

export function getSessionAnswers(sessionId: string): TestAnswer[] {
  const answers: TestAnswer[] = []
  for (const answer of db.answers.values()) {
    if (answer.session_id === sessionId) {
      answers.push(answer)
    }
  }
  return answers
}

// Recommendation operations
export function saveRecommendation(
  sessionId: string,
  destinationName: string,
  destinationCountry: string,
  matchPercentage: number,
  rank: number,
  aiReasoning?: string
): Recommendation {
  const recommendation: Recommendation = {
    id: crypto.randomUUID(),
    session_id: sessionId,
    destination_name: destinationName,
    destination_country: destinationCountry,
    match_percentage: matchPercentage,
    rank,
    ai_reasoning: aiReasoning || null,
    created_at: new Date().toISOString(),
  }
  db.recommendations.set(recommendation.id, recommendation)
  return recommendation
}

export function getSessionRecommendations(sessionId: string): Recommendation[] {
  const recommendations: Recommendation[] = []
  for (const rec of db.recommendations.values()) {
    if (rec.session_id === sessionId) {
      recommendations.push(rec)
    }
  }
  return recommendations.sort((a, b) => a.rank - b.rank)
}

// JWT utilities
export function generateJWT(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  const body = btoa(JSON.stringify({ 
    ...payload, 
    iat: Date.now(), 
    exp: Date.now() + 86400000 // 24 hours
  }))
  // In production, this should use a proper secret key
  const signature = btoa(JSON.stringify({ sig: crypto.randomUUID().slice(0, 8) }))
  return `${header}.${body}.${signature}`
}

export function verifyJWT(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    
    const payload = JSON.parse(atob(parts[1]))
    if (payload.exp && payload.exp < Date.now()) {
      return null // Token expired
    }
    return payload
  } catch {
    return null
  }
}
