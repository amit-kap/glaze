import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@amit-kap/glaze/components/tabs"

// The theme's type scale in use: a short article, headings in the heading
// typeface and running text in the body one.
export function TypographyDemo() {
  return (
    <article className="flex max-w-prose flex-col gap-3 text-body">
      <p className="text-caption text-muted-foreground">
        Field notes · 6 min read
      </p>
      <h2 className="font-heading text-display font-strong text-balance">
        Designing for the quiet hours
      </h2>
      <p className="text-pretty text-muted-foreground">
        Most of a team's work happens between meetings, in the long stretches
        where nobody is watching the dashboard. A good tool stays out of the way
        then and speaks up only when something needs a decision.
      </p>
      <h3 className="mt-4 font-heading text-heading font-strong">
        Start with the defaults
      </h3>
      <p className="text-pretty">
        People rarely change settings, so the defaults are the product. Pick the
        calmest option that still works for a busy Monday, and make the louder
        ones easy to find when they're needed.
      </p>
      <h4 className="mt-2 font-heading text-title font-medium">
        Let the content lead
      </h4>
      <p className="text-pretty">
        Chrome should frame the work, not compete with it. Keep borders light,
        reserve colour for state, and let a clear type scale do the organising.
      </p>
      <p className="mt-2 text-caption text-muted-foreground">
        Written by the design team. Last updated October 11.
      </p>
    </article>
  )
}

// Mirrors the Typeset stories: the markup a markdown renderer produces, with
// every element `typeset` styles, comfortable, compact and right to left.
// Light and dark follow the page.
function TypesetEnglish() {
  return (
    <>
      <h1>Release checklist</h1>
      <p>
        Ship <strong>Glaze 0.8</strong> in <em>three</em> steps, and read the{" "}
        <a href="https://example.com/releases">release guide</a> first. Run{" "}
        <code>npm run check:tokens</code>, or press <kbd>⌘</kbd> <kbd>K</kbd>.
      </p>
      <h2>Steps</h2>
      <ol>
        <li>Bump the version.</li>
        <li>
          Merge to <code>main</code>:
          <ul>
            <li>wait for the checks</li>
          </ul>
        </li>
      </ol>
      <h3>To do</h3>
      <ul className="contains-task-list">
        <li className="task-list-item">
          <input type="checkbox" checked disabled readOnly /> Write the
          changelog
        </li>
        <li className="task-list-item">
          <input type="checkbox" disabled readOnly /> Update the docs
        </li>
      </ul>
      <h4>Notes</h4>
      <blockquote>
        <p>Ship small. A release that changes one thing is easy to undo.</p>
      </blockquote>
      <pre>
        <code>{`npm run check:tokens
npx turbo lint typecheck build`}</code>
      </pre>
      <table>
        <thead>
          <tr>
            <th>Step</th>
            <th>Owner</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Merge</td>
            <td>Amit</td>
            <td>2 min</td>
          </tr>
          <tr>
            <td>Publish</td>
            <td>CI</td>
            <td>6 min</td>
          </tr>
        </tbody>
      </table>
      <hr />
      <p>
        <img
          src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='48'%3E%3Crect width='160' height='48' fill='%23d4d4d8'/%3E%3Cpath d='M0 40 45 18l30 15 35-22 50 29v8H0z' fill='%23a1a1aa'/%3E%3C/svg%3E"
          width={160}
          height={48}
          alt="A placeholder picture"
        />
      </p>
      <dl>
        <dt>Compact</dt>
        <dd>Smaller text and tighter space.</dd>
      </dl>
      <h5>Small heading</h5>
      <p>
        <del>Old text</del> is struck through.
      </p>
      <h6>Smallest heading</h6>
    </>
  )
}

function TypesetHebrew() {
  return (
    <>
      <h1>רשימת בדיקה</h1>
      <p>
        משחררים את <strong>Glaze 0.8</strong> בשלושה <em>צעדים</em>, אחרי
        שקוראים את <a href="https://example.com/releases">המדריך</a>. מריצים{" "}
        <code>npm run check:tokens</code>, או לוחצים <kbd>⌘</kbd> <kbd>K</kbd>.
      </p>
      <h2>צעדים</h2>
      <ol>
        <li>מעלים את הגרסה.</li>
        <li>
          ממזגים ל-<code>main</code>:
          <ul>
            <li>ממתינים לבדיקות</li>
          </ul>
        </li>
      </ol>
      <h3>לביצוע</h3>
      <ul className="contains-task-list">
        <li className="task-list-item">
          <input type="checkbox" checked disabled readOnly /> לכתוב את יומן
          השינויים
        </li>
        <li className="task-list-item">
          <input type="checkbox" disabled readOnly /> לעדכן את התיעוד
        </li>
      </ul>
      <h4>הערות</h4>
      <blockquote>
        <p>משחררים בקטן. שחרור שמשנה דבר אחד קל לבטל.</p>
      </blockquote>
      <pre>
        <code>{`npm run check:tokens
npx turbo lint typecheck build`}</code>
      </pre>
      <table>
        <thead>
          <tr>
            <th>צעד</th>
            <th>אחראי</th>
            <th>זמן</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>מיזוג</td>
            <td>עמית</td>
            <td>2 דקות</td>
          </tr>
          <tr>
            <td>פרסום</td>
            <td>CI</td>
            <td>6 דקות</td>
          </tr>
        </tbody>
      </table>
      <hr />
      <p>
        <img
          src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='48'%3E%3Crect width='160' height='48' fill='%23d4d4d8'/%3E%3Cpath d='M0 40 45 18l30 15 35-22 50 29v8H0z' fill='%23a1a1aa'/%3E%3C/svg%3E"
          width={160}
          height={48}
          alt="תמונת מקום שמור"
        />
      </p>
      <dl>
        <dt>דחוס</dt>
        <dd>טקסט קטן ומרווח צפוף.</dd>
      </dl>
      <h5>כותרת קטנה</h5>
      <p>
        <del>טקסט ישן</del> עם קו חוצה.
      </p>
      <h6>הכותרת הקטנה ביותר</h6>
    </>
  )
}

export function TypesetDemo() {
  return (
    <Tabs defaultValue="comfortable" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="comfortable">Comfortable</TabsTrigger>
        <TabsTrigger value="compact">Compact</TabsTrigger>
        <TabsTrigger value="rtl">Right to left</TabsTrigger>
      </TabsList>
      <TabsContent value="comfortable" className="pt-4">
        <div className="typeset">
          <TypesetEnglish />
        </div>
      </TabsContent>
      <TabsContent value="compact" className="pt-4">
        <div className="typeset-compact">
          <TypesetEnglish />
        </div>
      </TabsContent>
      <TabsContent value="rtl" className="pt-4" dir="rtl">
        <div className="typeset">
          <TypesetHebrew />
        </div>
      </TabsContent>
    </Tabs>
  )
}
