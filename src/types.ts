export type Lang = 'en' | 'ur';
export type Text = Record<Lang, string>;
export type Jurisdiction = 'PK' | 'PB' | 'SD' | 'KP' | 'BL' | 'ICT' | 'GB' | 'AJK';
export interface Right {
  id: string;
  title: Text;
  summary: Text;            // readable in 10-15 seconds
  sayToOfficer: Text;
  exceptions: Text[];
  reference: { law: string; provision: string };
  officialText: string;     // exact wording, never paraphrased
  jurisdictions: Jurisdiction[];
  source: { title: string; publisher: string; url: string; editionDate?: string; accessed: string };
  amendment?: { title: string; url: string; gazetteDate: string };
  lastVerified: string;      // date the wording was last checked, not the access date
  verification: { status: 'draft' | 'needs-legal-review' | 'source-verified' | 'lawyer-reviewed'; note: string; reviewedBy?: string; reviewedOn?: string };
  kind: 'constitutional' | 'statute' | 'procedure';
  guidance: Text;
  complaint?: { name: Text; url: string };
  institutions: string[];
  situations: string[];
  category: string;
  keywords: string[];       // English, Urdu, Roman Urdu
}
export interface Taxonomy {
  institutions: Record<string, string[]>;
  situations: Record<string, string[]>;
  categories: Record<string, string[]>;
  synonyms: string[][];
}
