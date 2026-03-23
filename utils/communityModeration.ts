export const COMMUNITY_TERMS_ACCEPTED_KEY = 'community_terms_accepted_v1';

export const COMMUNITY_TERMS_SUMMARY =
  'By posting or commenting, you agree to our Community Terms (EULA): no objectionable, hateful, sexual, violent, harassing, or abusive content. Abusive users and violating content may be removed without notice.';

const BLOCKED_TERMS = [
  'kill yourself',
  'kys',
  'nigger',
  'faggot',
  'whore',
  'rape',
  'porn',
  'slut',
  'bitch',
  'asshole',
  'fuck you',
];

export const containsObjectionableContent = (value: string): boolean => {
  const text = value.trim().toLowerCase();
  if (!text) return false;

  return BLOCKED_TERMS.some((term) => text.includes(term));
};
