export const GENDERS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];
export const GENDER_PREFERENCES = [
  { value: 'ANY', label: 'No preference' },
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
];
export const OCCUPATIONS = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'WORKING', label: 'Working' },
];
export const LOOKING_FOR = [
  { value: 'ROOM', label: 'A room' },
  { value: 'FLATMATE', label: 'A flatmate' },
  { value: 'BOTH', label: 'Room or flatmate' },
];
export const FOODS = [
  { value: 'VEG', label: 'Vegetarian' },
  { value: 'NON_VEG', label: 'Non-vegetarian' },
  { value: 'EGG', label: 'Eggetarian' },
];
export const SLEEP_SCHEDULES = [
  { value: 'EARLY_BIRD', label: 'Early bird' },
  { value: 'NIGHT_OWL', label: 'Night owl' },
];
export const IMPORTANCE = [
  { value: 'MUST_HAVE', label: 'Must have' },
  { value: 'IMPORTANT', label: 'Important' },
  { value: 'NICE_TO_HAVE', label: 'Nice to have' },
];
const YES_NO = [
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];
const LEVELS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }));

/** What a user can ask for in a flatmate. `kind` decides which inputs the requirement form shows. */
export const REQUIREMENT_FIELDS = [
  { category: 'GENDER', label: 'Flatmate gender', kind: 'select', options: GENDER_PREFERENCES, initial: 'FEMALE' },
  { category: 'AGE', label: 'Age range', kind: 'age' },
  { category: 'LOCATION', label: 'Distance from my area (km)', kind: 'radius' },
  { category: 'BUDGET', label: 'Budget overlaps with mine', kind: 'none' },
  { category: 'SMOKING', label: 'Flatmate smokes', kind: 'select', options: YES_NO, initial: 'false' },
  { category: 'DRINKING', label: 'Flatmate drinks', kind: 'select', options: YES_NO, initial: 'false' },
  { category: 'FOOD', label: 'Food preference', kind: 'select', options: FOODS, initial: 'VEG' },
  { category: 'SLEEP', label: 'Sleep schedule', kind: 'select', options: SLEEP_SCHEDULES, initial: 'EARLY_BIRD' },
  { category: 'CLEANLINESS', label: 'Cleanliness, at least (1-5)', kind: 'select', options: LEVELS, initial: '4' },
  { category: 'NOISE', label: 'Noise tolerance (1-5)', kind: 'select', options: LEVELS, initial: '3' },
  { category: 'GUESTS', label: 'Okay with guests', kind: 'select', options: YES_NO, initial: 'true' },
  { category: 'PETS', label: 'Has or likes pets', kind: 'select', options: YES_NO, initial: 'true' },
  { category: 'WFH', label: 'Works from home', kind: 'select', options: YES_NO, initial: 'false' },
];

export const BREAKDOWN_LABELS = {
  location: 'Location',
  budget: 'Budget',
  lifestyle: 'Lifestyle',
  schedule: 'Schedule',
  age: 'Age',
  gender: 'Gender',
};

export const labelOf = (options, value) => options.find((o) => o.value === value)?.label ?? value;
