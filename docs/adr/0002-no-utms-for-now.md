# No UTMs for now

The links to this site that I share have no UTMs, and the only visit counter is Vercel Web Analytics. Its free plan shows the site a visitor came from (the referrer), but not the UTMs. That is enough for LinkedIn, X and GitHub. Decided on 2027-01-02.

A UTM is text at the end of a link, such as `?utm_source=cv&utm_medium=pdf`, that says where the link was shared. Writing one is free. What may cost money is a tool that shows them.

## Considered options

Prices and limits as read on 2027-01-02. Check them again before choosing.

- **Vercel Web Analytics with UTMs.** It needs the Pro plan with Web Analytics Plus (10 dollars a month more), or Enterprise. The free plan has 50,000 events a month and shows 1 month. See [the prices](https://vercel.com/docs/analytics/limits-and-pricing).
- **Umami**, the best option if UTMs are needed one day. It shows them on its free plan, without cookies: 100,000 events a month, 1 website and 6 months of history. It means one more account, and a script from another company. See [the prices](https://umami.is/pricing).
- **Google Analytics.** Free, and it shows UTMs, but it normally uses cookies. In Spain that needs a banner to ask first and a privacy text in every language, and the visitors who say no are not fully counted.

## Consequences

- Visits from the PDFs of the CV, emails and some apps often have no referrer, so we cannot tell where they came from. To know if the CV brings visits is the main reason to change this decision.

## If we use them later

- The site is ready: the canonical links leave UTMs out, and `allowQuery: []` in `vite.config.ts` gives every tagged link the same stored page.
- Use these links, always in lower case:

  | Where | Link |
  |---|---|
  | PDFs of the CV | `https://arnauprz.com/?utm_source=cv&utm_medium=pdf` |
  | LinkedIn | `https://arnauprz.com/?utm_source=linkedin&utm_medium=social` |
  | X | `https://arnauprz.com/?utm_source=x&utm_medium=social` |
  | GitHub | `https://arnauprz.com/?utm_source=github&utm_medium=social` |

- The PDFs have no link to the site yet. They are printed from the CV page, so show the link only in print: a UTM on a link inside the site can hide where the visitor really came from.
- Never put personal data in a UTM, such as the name of a recruiter. Everybody can see it in the address.
- For Umami, create the website at [cloud.umami.is](https://cloud.umami.is) and add its script with the Website ID, which is not a secret. Limit it to `arnauprz.com`, so that the private copies of Vercel do not count.
