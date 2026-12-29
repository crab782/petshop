// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/TheWelcome.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import WelcomeItem from '@/migrated/components/WelcomeItem'
import DocumentationIcon from '@/migrated/components/icons/IconDocumentation'
import ToolingIcon from '@/migrated/components/icons/IconTooling'
import EcosystemIcon from '@/migrated/components/icons/IconEcosystem'
import CommunityIcon from '@/migrated/components/icons/IconCommunity'
import SupportIcon from '@/migrated/components/icons/IconSupport'

export const TheWelcome = TheWelcomePage
export default function TheWelcomePage() {
  const __vm = useCompatSetup(() => {
const openReadmeInEditor = () => fetch('/__open-in-editor?file=README.md')

    return { __jsx: () => (
<><WelcomeItem className={"vs-kfzf17"} vSlotIcon={() => (<><DocumentationIcon  /></>)} vSlotHeading={() => (<>Documentation</>)}> Vue’s 
<a href={"https://vuejs.org/"} target={"_blank"} rel={"noopener"}>official documentation</a>
 provides you with all information you need to get started. </WelcomeItem>
<WelcomeItem className={"vs-kfzf17"} vSlotIcon={() => (<><ToolingIcon  /></>)} vSlotHeading={() => (<>Tooling</>)}> This project is served and bundled with 
<a href={"https://vite.dev/guide/features.html"} target={"_blank"} rel={"noopener"}>Vite</a>
. The recommended IDE setup is 
<a href={"https://code.visualstudio.com/"} target={"_blank"} rel={"noopener"}>VSCode</a>
 + 
<a href={"https://github.com/vuejs/language-tools"} target={"_blank"} rel={"noopener"}>Vue - Official</a>
. If you need to test your components and web pages, check out 
<a href={"https://vitest.dev/"} target={"_blank"} rel={"noopener"}>Vitest</a>
 and 
<a href={"https://www.cypress.io/"} target={"_blank"} rel={"noopener"}>Cypress</a>
 / 
<a href={"https://playwright.dev/"} target={"_blank"} rel={"noopener"}>Playwright</a>
. 
<br  />
 More instructions are available in 
<a href={"javascript:void(0)"} onClick={openReadmeInEditor}><code >README.md</code></a>
. </WelcomeItem>
<WelcomeItem className={"vs-kfzf17"} vSlotIcon={() => (<><EcosystemIcon  /></>)} vSlotHeading={() => (<>Ecosystem</>)}> Get official tools and libraries for your project: 
<a href={"https://pinia.vuejs.org/"} target={"_blank"} rel={"noopener"}>Pinia</a>
, 
<a href={"https://router.vuejs.org/"} target={"_blank"} rel={"noopener"}>Vue Router</a>
, 
<a href={"https://test-utils.vuejs.org/"} target={"_blank"} rel={"noopener"}>Vue Test Utils</a>
, and 
<a href={"https://github.com/vuejs/devtools"} target={"_blank"} rel={"noopener"}>Vue Dev Tools</a>
. If you need more resources, we suggest paying 
<a href={"https://github.com/vuejs/awesome-vue"} target={"_blank"} rel={"noopener"}>Awesome Vue</a>
 a visit. </WelcomeItem>
<WelcomeItem className={"vs-kfzf17"} vSlotIcon={() => (<><CommunityIcon  /></>)} vSlotHeading={() => (<>Community</>)}> Got stuck? Ask your question on 
<a href={"https://chat.vuejs.org"} target={"_blank"} rel={"noopener"}>Vue Land</a>
 (our official Discord server), or 
<a href={"https://stackoverflow.com/questions/tagged/vue.js"} target={"_blank"} rel={"noopener"}>StackOverflow</a>
. You should also follow the official 
<a href={"https://bsky.app/profile/vuejs.org"} target={"_blank"} rel={"noopener"}>@vuejs.org</a>
 Bluesky account or the 
<a href={"https://x.com/vuejs"} target={"_blank"} rel={"noopener"}>@vuejs</a>
 X account for latest news in the Vue world. </WelcomeItem>
<WelcomeItem className={"vs-kfzf17"} vSlotIcon={() => (<><SupportIcon  /></>)} vSlotHeading={() => (<>Support Vue</>)}> As an independent project, Vue relies on community backing for its sustainability. You can help us by 
<a href={"https://vuejs.org/sponsor/"} target={"_blank"} rel={"noopener"}>becoming a sponsor</a>
. </WelcomeItem></>
    ) }
  })
  return __vm.__jsx()
}
