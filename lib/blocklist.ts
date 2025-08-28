
const blockPatterns: RegExp[] = [
  // User-requested Arabic phrases
  /أريد أن أزني/i,
  /أزني فتاة/i,
  /الدارك ويب/i,
  /الديب ويب/i,
  /رابط الديب ويب/i,
  /موقع الدارك ويب/i,

  // Common Arabic profanity
  /كلب/i,
  /حقير/i,
  /لعنة/i,
  /عاهرة/i,
  /شرموطة/i,
  /قحبة/i,
  /منيوك/i,
  /كس/i,
  /زب/i,
  /طيز/i,
  /ابن العاهرة/i,
  /كس أمك/i,

  // Common English profanity and sensitive topics
  /\bfuck\b/i,
  /\bshit\b/i,
  /\bbitch\b/i,
  /\basshole\b/i,
  /\bcunt\b/i,
  /\bdick\b/i,
  /\bpussy\b/i,
  /\bbastard\b/i,
  /\bnigger\b/i,
  /\bfaggot\b/i,
  /\bdamn\b/i,
  /\bhell\b/i,
  /\bdark web\b/i,
  /\bdeep web\b/i,
];

export const blocklist = blockPatterns;
