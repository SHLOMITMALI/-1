import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Survey Response Schema
export const surveyResponses = pgTable("survey_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  occupation: text("occupation"),
  occupation_other: text("occupation_other"),
  ai_usage: text("ai_usage"),
  improvement_areas: jsonb("improvement_areas").$type<string[]>(),
  improvement_areas_other: text("improvement_areas_other"),
  main_problem: text("main_problem"),
  important_factor: text("important_factor"),
  conversion_factor: text("conversion_factor"),
  contact_interest: text("contact_interest"),
  full_name: text("full_name"),
  phone: text("phone"),
  email: text("email"),
  time_taken_seconds: integer("time_taken_seconds"),
  submitted_at: timestamp("submitted_at"),
  completed: boolean("completed").default(false),
});

export const insertSurveyResponseSchema = createInsertSchema(surveyResponses).omit({
  id: true,
});

export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;
export type SurveyResponse = typeof surveyResponses.$inferSelect;

// Question type definitions for frontend
export type QuestionType = 'radio' | 'checkbox' | 'textarea' | 'contact';

export interface QuestionOption {
  value: string;
  label: string;
  icon: string;
}

export interface Question {
  id: number;
  name: string;
  title: string;
  subtitle?: string;
  icon: string;
  type: QuestionType;
  required?: boolean;
  estimatedTime?: number;
  options?: QuestionOption[];
  placeholder?: string;
  minLength?: number;
  hasOther?: boolean;
  otherPlaceholder?: string;
}
