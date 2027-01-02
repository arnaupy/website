# The limit of the contact form is in the Vercel firewall

Each visitor (IP address) can send the contact form 3 times every 10 minutes, and after that gets the status 429. The rule "Contact form limit" of the Vercel firewall does it, before the request reaches our code. Without a limit, one program could fill the inbox and use up the emails that Resend sends for free each day. Decided on 2027-01-02.

The rule is not in this repository: nothing in the code shows that it exists. To see it, run `vercel firewall rules inspect "Contact form limit"`.

## Considered options

- **5 messages every 10 minutes**, the first idea. Nobody needs more than 3, and with 3 the free emails of Resend last longer.
- **A limit for each hour or day**, which would protect those emails better. The free plan of Vercel only has one rule like this, of 10 minutes at most.
- **Counting in our own code.** It needs a place to keep the count, and the site has no database yet.

## Consequences

- People who share an IP address, as in an office, share the limit.
- Vercel counts in each of its regions separately, so the limit is not exact.
- The form shows its own text for the status 429, which says to try again in 10 minutes. If the limit changes, change that text too. What the visitor wrote stays in the form.
- It does not stop somebody who uses many addresses. When the newsletter brings a database, add a maximum for each day there.
- The free plan has no more rules of this kind: another form will need its limit in the code.
