import type {Locale} from "@/lib/locale";

// Page copy for each language in lib/locale.ts.
export const dictionaries = {
  en: {
    title: "0Password",
    description: "See a site's password rules right on its login screen.",
    tagline: "See a site's password rules right on its login screen, before you guess and get rejected.",
    points: [
      "Shows the rules under the password field: length, required characters, what is not allowed.",
      "Checks your input against each rule as you type, without sending it anywhere.",
      "Stores no passwords. It only collects each site's rules, gathered by contributors on GitHub.",
    ],
    install: "Chrome Web Store",
    installSoon: "Coming soon",
    reportTitle: "Missing a site?",
    reportBody: "Rules are collected in the open. Request a rule for a site on GitHub.",
    report: "Request a rule",
    sourceTitle: "Source code",
    repositories: {
      db: "Rule database",
      api: "API and this site",
      chrome: "Chrome extension",
    },
  },
  ko: {
    title: "0Password",
    description: "로그인 화면에서 그 사이트의 비밀번호 규칙을 바로 보여줍니다.",
    tagline: "로그인 화면에서 그 사이트의 비밀번호 규칙을 바로 보여줍니다. 짐작하다 틀릴 필요 없이요.",
    points: [
      "비밀번호 입력란 아래에 길이, 꼭 넣어야 하는 문자, 쓸 수 없는 문자 같은 규칙을 보여줍니다.",
      "입력하는 동안 규칙마다 충족 여부를 확인합니다. 입력값은 어디에도 보내지 않습니다.",
      "비밀번호는 저장하지 않습니다. 기여자들이 GitHub 에서 모은 사이트별 규칙만 씁니다.",
    ],
    install: "크롬 웹스토어",
    installSoon: "준비 중",
    reportTitle: "찾는 사이트가 없나요?",
    reportBody: "규칙은 공개적으로 모읍니다. GitHub 에서 사이트 규칙을 요청할 수 있어요.",
    report: "규칙 요청하기",
    sourceTitle: "소스 코드",
    repositories: {
      db: "규칙 데이터베이스",
      api: "API 와 이 사이트",
      chrome: "크롬 익스텐션",
    },
  },
} as const satisfies Record<Locale, unknown>

// Privacy policy page (/{lang}/privacy, spec §3.2). Kept apart from the landing copy above.
// Bump effectiveDate whenever the policy text changes.
export const privacyDictionaries = {
  en: {
    title: "Privacy policy",
    description: "What the 0Password Chrome extension and this site send, keep and share.",
    effectiveDate: "Effective December 21, 2026",
    intro: "This policy covers the 0Password Chrome extension (the extension) and this site, 0password.startergate.dev, which serves the rule lookup API. 0Password has no accounts or sign-up and does not collect personal information.",
    sections: [
      {
        heading: "What the extension sends",
        items: [
          "When the extension finds a login screen, or when you open its popup, it sends the host name of that tab (for example accounts.example.com) to this site's rule lookup API.",
          "The host name is used only to look up that site's password rules.",
          "The result for a host is cached in the extension for one day, and the host name is not sent again during that time.",
        ],
      },
      {
        heading: "What the extension does not send",
        lead: "Apart from a rule report you start yourself (below), the extension never sends the following anywhere:",
        items: [
          "Your password or anything else you type.",
          "The full URL, path or query string of the page.",
          "Cookies.",
          "Account information.",
        ],
      },
      {
        heading: "What stays in your browser",
        items: [
          "To show which rules your password meets, the extension reads the password you are typing and the username in the same form, only inside the page. These values are never sent or stored anywhere.",
          "For each host name it looks up, the extension stores the rule it received (including a result that the site has no rule) and the time it was received in chrome.storage.local in your browser. After a day the rule is looked up again, but old entries are not deleted; they stay until you remove the extension. This storage never leaves your browser.",
        ],
      },
      {
        heading: "Reporting a rule",
        items: [
          "Only when you click Report in the popup, the extension opens the rule request issue form on GitHub in a new tab, pre-filled with the domain, the page address without its query string and fragment, and the current rule. Your password is never included.",
          "These values are part of the form's address, so GitHub receives them as soon as the tab opens, even if you do not submit the form. They become a public issue only when you submit it. GitHub handles them under its own privacy policy.",
        ],
      },
      {
        heading: "What the server keeps",
        items: [
          "This site does not store the host names it receives.",
          "The hosting provider, Vercel, may keep access logs that include the request path (which contains the host name). They are retained according to Vercel's policy.",
        ],
      },
      {
        heading: "Sharing",
        items: [
          "We do not sell information or share it with third parties. The only exception is a rule report you open yourself, which goes to GitHub as described above.",
        ],
      },
    ],
    contactHeading: "Contact",
    contactBody: "Questions about this policy can be asked through GitHub issues.",
    contactLink: "zero-password-api issues",
    changes: "If this policy changes, this page is updated along with the effective date.",
  },
  ko: {
    title: "개인정보처리방침",
    description: "0Password 크롬 익스텐션과 이 사이트가 무엇을 보내고, 남기고, 공유하는지 설명합니다.",
    effectiveDate: "시행일 2026년 12월 21일",
    intro: "이 방침은 0Password 크롬 익스텐션(이하 익스텐션)과 규칙 조회 API 를 제공하는 이 사이트(0password.startergate.dev)에 적용됩니다. 0Password 에는 계정이나 회원가입이 없고, 개인정보를 수집하지 않습니다.",
    sections: [
      {
        heading: "익스텐션이 보내는 정보",
        items: [
          "익스텐션이 로그인 화면을 찾았거나 사용자가 팝업을 열었을 때, 그 탭의 호스트 이름(예: accounts.example.com)을 이 사이트의 규칙 조회 API 로 보냅니다.",
          "호스트 이름은 그 사이트의 비밀번호 규칙을 찾는 데만 씁니다.",
          "한 호스트의 조회 결과는 익스텐션에 하루 동안 캐시되어, 그동안은 호스트 이름을 다시 보내지 않습니다.",
        ],
      },
      {
        heading: "익스텐션이 보내지 않는 정보",
        lead: "직접 여는 규칙 제보(아래)를 빼면, 익스텐션은 다음을 어디에도 보내지 않습니다.",
        items: [
          "비밀번호와 그 밖에 입력한 내용",
          "페이지의 전체 URL, 경로, 질의 문자열",
          "쿠키",
          "계정 정보",
        ],
      },
      {
        heading: "브라우저 안에만 있는 정보",
        items: [
          "비밀번호가 규칙을 충족하는지 보여 주려고, 입력 중인 비밀번호와 같은 폼의 아이디 값을 페이지 안에서만 읽습니다. 이 값은 어디에도 보내거나 저장하지 않습니다.",
          "익스텐션은 조회한 호스트 이름마다 받아 온 규칙(규칙이 없다는 결과 포함)과 받은 시각을 브라우저의 chrome.storage.local 에 저장합니다. 하루가 지나면 규칙을 다시 조회하지만 지난 항목을 지우지는 않으며, 익스텐션을 삭제할 때 함께 지워집니다. 이 저장소는 브라우저 밖으로 보내지 않습니다.",
        ],
      },
      {
        heading: "규칙 제보하기",
        items: [
          "팝업에서 제보하기를 누를 때만 GitHub 의 규칙 요청 이슈 폼을 새 탭으로 엽니다. 폼에는 도메인, 질의 문자열과 # 뒷부분을 뺀 페이지 주소, 현재 규칙이 미리 채워집니다. 비밀번호는 넣지 않습니다.",
          "이 값들은 폼 주소에 들어 있어서, 폼을 제출하지 않더라도 탭이 열리는 순간 GitHub 에 전달됩니다. 이슈로 공개되는 것은 사용자가 폼을 제출했을 때뿐입니다. GitHub 에 전달된 값은 GitHub 의 개인정보처리방침을 따릅니다.",
        ],
      },
      {
        heading: "서버에 남는 정보",
        items: [
          "이 사이트는 받은 호스트 이름을 따로 저장하지 않습니다.",
          "호스팅 업체(Vercel)의 접근 로그에 요청 경로(호스트 이름이 들어 있음)가 남을 수 있습니다. 보관 기간은 Vercel 의 정책을 따릅니다.",
        ],
      },
      {
        heading: "제3자 제공",
        items: [
          "정보를 판매하거나 제3자에게 제공하지 않습니다. 사용자가 직접 여는 규칙 제보만 위에서 설명한 대로 GitHub 에 전달됩니다.",
        ],
      },
    ],
    contactHeading: "문의",
    contactBody: "이 방침에 관한 문의는 GitHub 이슈로 남겨 주세요.",
    contactLink: "zero-password-api 이슈",
    changes: "방침이 바뀌면 이 페이지와 시행일을 함께 고칩니다.",
  },
} as const satisfies Record<Locale, unknown>

export type Dictionary = (typeof dictionaries)[Locale]

export const links = {
  ruleRequest: "https://github.com/startergate/zero-password-db/issues/new?template=rule-request.yml",
  // Contact for the privacy policy (spec §3.2)
  contact: "https://github.com/startergate/zero-password-api/issues",
  repositories: {
    db: "https://github.com/startergate/zero-password-db",
    api: "https://github.com/startergate/zero-password-api",
    chrome: "https://github.com/startergate/zero-password-chrome",
  },
} as const

// 404 page for pages under /{lang} (spec §3.3). Kept apart from the landing copy above.
export const notFoundDictionaries = {
  en: {
    title: "Page not found",
    body: "This page doesn't exist or has moved.",
    home: "Go to home",
  },
  ko: {
    title: "페이지를 찾을 수 없어요",
    body: "주소가 바뀌었거나 없는 페이지예요.",
    home: "처음으로",
  },
} as const satisfies Record<Locale, unknown>
