import{a as b,V as y}from"./VRow-c9d24794.js";import{V as h}from"./form-5215b4f2.js";import{V}from"./VCheckbox-a6f95980.js";import{d as p,o as a,h as r,f as n,c as C,F as R,j as W,t as v,b as c,z as $,e as d,B as I,x as z,y as _,A as g,r as k,p as x,a3 as f,a1 as S}from"./index-756ee375.js";import{_ as w}from"./_plugin-vue_export-helper-c27b6911.js";import{a as U,V as B}from"./VRadioGroup-bf3f4656.js";import{_ as G}from"./CustomRadiosWithIcon-62fb84c6.js";import{V as F}from"./VSpacer-92e886a2.js";import{_ as E}from"./AppCardCode.vue_vue_type_style_index_0_lang-672e5ef2.js";import{_ as P}from"./CustomRadios-0c7b2e3b.js";/* empty css              */import"./VCheckboxBtn-ee40bb29.js";import"./VSelectionControl-c855bd34.js";import"./VInput-e7c59d9d.js";import"./VImg-6937f96a.js";import"./createSimpleFunctional-4adecfb2.js";import"./constants-c060b6d7.js";import"./VCard-1c01355b.js";import"./VAvatar-e5cd807b.js";import"./VCardText-07410a85.js";import"./VDivider-32983ed4.js";const T=["src"],L=p({__name:"CustomCheckboxesWithImage",props:{selectedCheckbox:{},checkboxContent:{},gridColumn:{}},emits:["update:selectedCheckbox"],setup(m,{emit:l}){const e=m,u=l,s=o=>{typeof o!="boolean"&&u("update:selectedCheckbox",o)};return(o,i)=>e.checkboxContent&&e.selectedCheckbox?(a(),r(y,{key:0},{default:n(()=>[(a(!0),C(R,null,W(e.checkboxContent,t=>(a(),r(b,v({key:t.value},o.gridColumn),{default:n(()=>[c(h,{class:$(["custom-input custom-checkbox rounded cursor-pointer w-100",e.selectedCheckbox.includes(t.value)?"active":""])},{default:n(()=>[d("div",null,[c(V,{id:`custom-checkbox-with-img-${t.value}`,"model-value":e.selectedCheckbox,value:t.value,"onUpdate:modelValue":s},null,8,["id","model-value","value"])]),d("img",{src:t.bgImage,alt:"bg-img",class:"custom-checkbox-image"},null,8,T)]),_:2},1032,["class"]),t.label||o.$slots.label?(a(),r(h,{key:0,for:`custom-checkbox-with-img-${t.value}`,class:"cursor-pointer"},{default:n(()=>[I(o.$slots,"label",{label:t.label},()=>[z(_(t.label),1)],!0)]),_:2},1032,["for"])):g("",!0)]),_:2},1040))),128))]),_:3})):g("",!0)}});const N=w(L,[["__scopeId","data-v-3c423558"]]),O="/assets/custom-checkbox-img-1-ad01355a.png",J="/assets/custom-checkbox-img-2-2d35a86b.png",A="/assets/custom-checkbox-img-3-1a4526bb.png",q=p({__name:"DemoCustomInputCustomCheckboxesWithImage",setup(m){const l=[{bgImage:O,value:"basic"},{bgImage:J,value:"premium"},{bgImage:A,value:"enterprise"}],e=k(["basic"]);return(u,s)=>{const o=N;return a(),r(o,{"selected-checkbox":x(e),"onUpdate:selectedCheckbox":s[0]||(s[0]=i=>f(e)?e.value=i:null),"checkbox-content":l,"grid-column":{sm:"4",cols:"12"}},null,8,["selected-checkbox"])}}}),H=["src"],K=p({__name:"CustomRadiosWithImage",props:{selectedRadio:{},radioContent:{},gridColumn:{}},emits:["update:selectedRadio"],setup(m,{emit:l}){const e=m,u=l,s=o=>{u("update:selectedRadio",o)};return(o,i)=>e.radioContent?(a(),r(B,{key:0,"model-value":e.selectedRadio,"onUpdate:modelValue":s},{default:n(()=>[c(y,null,{default:n(()=>[(a(!0),C(R,null,W(e.radioContent,t=>(a(),r(b,v({key:t.bgImage},o.gridColumn),{default:n(()=>[c(h,{class:$(["custom-input custom-radio rounded cursor-pointer w-100",e.selectedRadio===t.value?"active":""])},{default:n(()=>[I(o.$slots,"content",{item:t},()=>[t.bgImage?(a(),C("img",{key:0,src:t.bgImage,alt:"bg-img",class:"custom-radio-image"},null,8,H)):g("",!0)],!0),c(U,{id:`custom-radio-with-img-${t.value}`,value:t.value},null,8,["id","value"])]),_:2},1032,["class"]),t.label||o.$slots.label?(a(),r(h,{key:0,for:`custom-radio-with-img-${t.value}`,class:"cursor-pointer"},{default:n(()=>[I(o.$slots,"label",{label:t.label},()=>[z(_(t.label),1)],!0)]),_:2},1032,["for"])):g("",!0)]),_:2},1040))),128))]),_:3})]),_:3},8,["model-value"])):g("",!0)}});const M=w(K,[["__scopeId","data-v-3fa38bbf"]]),Q="/assets/custom-radio-img-1-9fd6addb.png",X="/assets/custom-radio-img-2-81c76549.png",Y="/assets/custom-radio-img-3-9150de6f.png",Z=p({__name:"DemoCustomInputCustomRadiosWithImage",setup(m){const l=[{bgImage:Q,value:"basic"},{bgImage:X,value:"premium"},{bgImage:Y,value:"enterprise"}],e=k("basic");return(u,s)=>{const o=M;return a(),r(o,{"selected-radio":x(e),"onUpdate:selectedRadio":s[0]||(s[0]=i=>f(e)?e.value=i:null),"radio-content":l,"grid-column":{sm:"4",cols:"12"}},null,8,["selected-radio"])}}}),ee={class:"d-flex flex-column align-center text-center gap-2"},te={class:"cr-title text-base"},oe={class:"text-sm clamp-text mb-0"},se=p({__name:"CustomCheckboxesWithIcon",props:{selectedCheckbox:{},checkboxContent:{},gridColumn:{}},emits:["update:selectedCheckbox"],setup(m,{emit:l}){const e=m,u=l,s=o=>{typeof o!="boolean"&&u("update:selectedCheckbox",o)};return(o,i)=>e.checkboxContent&&e.selectedCheckbox?(a(),r(y,{key:0},{default:n(()=>[(a(!0),C(R,null,W(e.checkboxContent,t=>(a(),r(b,v({key:t.title},o.gridColumn),{default:n(()=>[c(h,{class:$(["custom-input custom-checkbox-icon rounded cursor-pointer",e.selectedCheckbox.includes(t.value)?"active":""])},{default:n(()=>[I(o.$slots,"default",{item:t},()=>[d("div",ee,[c(S,v(t.icon,{class:"text-high-emphasis"}),null,16),d("h6",te,_(t.title),1),d("p",oe,_(t.desc),1)])],!0),d("div",null,[c(V,{"model-value":e.selectedCheckbox,value:t.value,"onUpdate:modelValue":s},null,8,["model-value","value"])])]),_:2},1032,["class"])]),_:2},1040))),128))]),_:3})):g("",!0)}});const ce=w(se,[["__scopeId","data-v-d40c51c3"]]),ne=p({__name:"DemoCustomInputCustomCheckboxesWithIcon",setup(m){const l=[{title:"Backup",desc:"Backup every file from your project.",value:"backup",icon:{icon:"tabler-server-2",size:"28"}},{title:"Encrypt",desc:"Translate your data to encrypted text.",value:"encrypt",icon:{icon:"tabler-ban",size:"28"}},{title:"Site Lock",desc:"Security tool to protect your website.",value:"site-lock",icon:{icon:"tabler-lock",size:"28"}}],e=k(["backup"]);return(u,s)=>{const o=ce;return a(),r(o,{"selected-checkbox":x(e),"onUpdate:selectedCheckbox":s[0]||(s[0]=i=>f(e)?e.value=i:null),"checkbox-content":l,"grid-column":{sm:"4",cols:"12"}},null,8,["selected-checkbox"])}}}),ae=p({__name:"DemoCustomInputCustomRadiosWithIcon",setup(m){const l=[{title:"Starter",desc:"For freelancers who work with multiple clients",value:"starter",icon:{icon:"tabler-rocket",size:"28"}},{title:"Personal",desc:"Join our talented community of talented digital agencies",value:"personal",icon:{icon:"tabler-star",size:"28"}},{title:"Enterprise",desc:"Team plan for free upto 15 seats",value:"enterprise",icon:{icon:"tabler-crown",size:"28"}}],e=k("starter");return(u,s)=>{const o=G;return a(),r(o,{"selected-radio":x(e),"onUpdate:selectedRadio":s[0]||(s[0]=i=>f(e)?e.value=i:null),"radio-content":l,"grid-column":{sm:"4",cols:"12"}},null,8,["selected-radio"])}}}),le={class:"flex-grow-1"},ie={class:"d-flex align-center mb-1"},re={class:"cr-title text-base"},ue={key:0,class:"text-disabled text-base"},me={class:"text-sm mb-0"},de=p({__name:"CustomCheckboxes",props:{selectedCheckbox:{},checkboxContent:{},gridColumn:{}},emits:["update:selectedCheckbox"],setup(m,{emit:l}){const e=m,u=l,s=o=>{typeof o!="boolean"&&u("update:selectedCheckbox",o)};return(o,i)=>e.checkboxContent&&e.selectedCheckbox?(a(),r(y,{key:0},{default:n(()=>[(a(!0),C(R,null,W(e.checkboxContent,t=>(a(),r(b,v({key:t.title},o.gridColumn),{default:n(()=>[c(h,{class:$(["custom-input custom-checkbox rounded cursor-pointer",e.selectedCheckbox.includes(t.value)?"active":""])},{default:n(()=>[d("div",null,[c(V,{"model-value":e.selectedCheckbox,value:t.value,"onUpdate:modelValue":s},null,8,["model-value","value"])]),I(o.$slots,"default",{item:t},()=>[d("div",le,[d("div",ie,[d("h6",re,_(t.title),1),c(F),t.subtitle?(a(),C("span",ue,_(t.subtitle),1)):g("",!0)]),d("p",me,_(t.desc),1)])],!0)]),_:2},1032,["class"])]),_:2},1040))),128))]),_:3})):g("",!0)}});const pe=w(de,[["__scopeId","data-v-efc85f9c"]]),be=p({__name:"DemoCustomInputCustomCheckboxes",setup(m){const l=[{title:"Discount",subtitle:"20%",desc:"Wow! Get 20% off on your next purchase!",value:"discount"},{title:"Updates",subtitle:"Free",desc:"Get Updates regarding related products.",value:"updates"}],e=k(["discount"]);return(u,s)=>{const o=pe;return a(),r(o,{"selected-checkbox":x(e),"onUpdate:selectedCheckbox":s[0]||(s[0]=i=>f(e)?e.value=i:null),"checkbox-content":l,"grid-column":{sm:"6",cols:"12"}},null,8,["selected-checkbox"])}}}),ge=p({__name:"DemoCustomInputCustomRadios",setup(m){const l=[{title:"Basic",subtitle:"Free",desc:"Get 1 project with 1 team member.",value:"basic"},{title:"Premium",subtitle:"$45.80",value:"premium",desc:"Get 5 projects with 5 team members."}],e=k("basic");return(u,s)=>{const o=P;return a(),r(o,{"selected-radio":x(e),"onUpdate:selectedRadio":s[0]||(s[0]=i=>f(e)?e.value=i:null),"radio-content":l,"grid-column":{sm:"6",cols:"12"}},null,8,["selected-radio"])}}}),_e={ts:`<script setup lang="ts">
import type { CustomInputContent } from '@core/types'

const checkboxContent: CustomInputContent[] = [
  {
    title: 'Discount',
    subtitle: '20%',
    desc: 'Wow! Get 20% off on your next purchase!',
    value: 'discount',
  },
  {
    title: 'Updates',
    subtitle: 'Free',
    desc: 'Get Updates regarding related products.',
    value: 'updates',
  },
]

const selectedCheckbox = ref(['discount'])
<\/script>

<template>
  <CustomCheckboxes
    v-model:selected-checkbox="selectedCheckbox"
    :checkbox-content="checkboxContent"
    :grid-column="{ sm: '6', cols: '12' }"
  />
</template>
`,js:`<script setup>
const checkboxContent = [
  {
    title: 'Discount',
    subtitle: '20%',
    desc: 'Wow! Get 20% off on your next purchase!',
    value: 'discount',
  },
  {
    title: 'Updates',
    subtitle: 'Free',
    desc: 'Get Updates regarding related products.',
    value: 'updates',
  },
]

const selectedCheckbox = ref(['discount'])
<\/script>

<template>
  <CustomCheckboxes
    v-model:selected-checkbox="selectedCheckbox"
    :checkbox-content="checkboxContent"
    :grid-column="{ sm: '6', cols: '12' }"
  />
</template>
`},he={ts:`<script setup lang="ts">
import type { CustomInputContent } from '@core/types'

const checkboxContent: CustomInputContent[] = [
  {
    title: 'Backup',
    desc: 'Backup every file from your project.',
    value: 'backup',
    icon: { icon: 'tabler-server-2', size: '28' },
  },
  {
    title: 'Encrypt',
    desc: 'Translate your data to encrypted text.',
    value: 'encrypt',
    icon: { icon: 'tabler-ban', size: '28' },
  },
  {
    title: 'Site Lock',
    desc: 'Security tool to protect your website.',
    value: 'site-lock',
    icon: { icon: 'tabler-lock', size: '28' },
  },
]

const selectedCheckbox = ref(['backup'])
<\/script>

<template>
  <CustomCheckboxesWithIcon
    v-model:selected-checkbox="selectedCheckbox"
    :checkbox-content="checkboxContent"
    :grid-column="{ sm: '4', cols: '12' }"
  />
</template>
`,js:`<script setup>
const checkboxContent = [
  {
    title: 'Backup',
    desc: 'Backup every file from your project.',
    value: 'backup',
    icon: {
      icon: 'tabler-server-2',
      size: '28',
    },
  },
  {
    title: 'Encrypt',
    desc: 'Translate your data to encrypted text.',
    value: 'encrypt',
    icon: {
      icon: 'tabler-ban',
      size: '28',
    },
  },
  {
    title: 'Site Lock',
    desc: 'Security tool to protect your website.',
    value: 'site-lock',
    icon: {
      icon: 'tabler-lock',
      size: '28',
    },
  },
]

const selectedCheckbox = ref(['backup'])
<\/script>

<template>
  <CustomCheckboxesWithIcon
    v-model:selected-checkbox="selectedCheckbox"
    :checkbox-content="checkboxContent"
    :grid-column="{ sm: '4', cols: '12' }"
  />
</template>
`},Ce={ts:`<script setup lang="ts">
import bg1 from '@images/pages/custom-checkbox-img-1.png'
import bg2 from '@images/pages/custom-checkbox-img-2.png'
import bg3 from '@images/pages/custom-checkbox-img-3.png'

const checkboxContent: { bgImage: string; value: string }[] = [
  {
    bgImage: bg1,
    value: 'basic',
  },
  {
    bgImage: bg2,
    value: 'premium',
  },
  {
    bgImage: bg3,
    value: 'enterprise',
  },
]

const selectedCheckbox = ref(['basic'])
<\/script>

<template>
  <CustomCheckboxesWithImage
    v-model:selected-checkbox="selectedCheckbox"
    :checkbox-content="checkboxContent"
    :grid-column="{ sm: '4', cols: '12' }"
  />
</template>
`,js:`<script setup>
import bg1 from '@images/pages/custom-checkbox-img-1.png'
import bg2 from '@images/pages/custom-checkbox-img-2.png'
import bg3 from '@images/pages/custom-checkbox-img-3.png'

const checkboxContent = [
  {
    bgImage: bg1,
    value: 'basic',
  },
  {
    bgImage: bg2,
    value: 'premium',
  },
  {
    bgImage: bg3,
    value: 'enterprise',
  },
]

const selectedCheckbox = ref(['basic'])
<\/script>

<template>
  <CustomCheckboxesWithImage
    v-model:selected-checkbox="selectedCheckbox"
    :checkbox-content="checkboxContent"
    :grid-column="{ sm: '4', cols: '12' }"
  />
</template>
`},ke={ts:`<script setup lang="ts">
import type { CustomInputContent } from '@core/types'

const radioContent: CustomInputContent[] = [
  {
    title: 'Basic',
    subtitle: 'Free',
    desc: 'Get 1 project with 1 team member.',
    value: 'basic',
  },
  {
    title: 'Premium',
    subtitle: '$45.80',
    value: 'premium',
    desc: 'Get 5 projects with 5 team members.',
  },
]

const selectedRadio = ref('basic')
<\/script>

<template>
  <CustomRadios
    v-model:selected-radio="selectedRadio"
    :radio-content="radioContent"
    :grid-column="{ sm: '6', cols: '12' }"
  />
</template>
`,js:`<script setup>
const radioContent = [
  {
    title: 'Basic',
    subtitle: 'Free',
    desc: 'Get 1 project with 1 team member.',
    value: 'basic',
  },
  {
    title: 'Premium',
    subtitle: '$45.80',
    value: 'premium',
    desc: 'Get 5 projects with 5 team members.',
  },
]

const selectedRadio = ref('basic')
<\/script>

<template>
  <CustomRadios
    v-model:selected-radio="selectedRadio"
    :radio-content="radioContent"
    :grid-column="{ sm: '6', cols: '12' }"
  />
</template>
`},xe={ts:`<script setup lang="ts">
import type { CustomInputContent } from '@core/types'

const radioContent: CustomInputContent[] = [
  {
    title: 'Starter',
    desc: 'For freelancers who work with multiple clients',
    value: 'starter',
    icon: { icon: 'tabler-rocket', size: '28' },
  },
  {
    title: 'Personal',
    desc: 'Join our talented community of talented digital agencies',
    value: 'personal',
    icon: { icon: 'tabler-star', size: '28' },
  },
  {
    title: 'Enterprise',
    desc: 'Team plan for free upto 15 seats',
    value: 'enterprise',
    icon: { icon: 'tabler-crown', size: '28' },
  },
]

const selectedRadio = ref('starter')
<\/script>

<template>
  <CustomRadiosWithIcon
    v-model:selected-radio="selectedRadio"
    :radio-content="radioContent"
    :grid-column="{ sm: '4', cols: '12' }"
  />
</template>
`,js:`<script setup>
const radioContent = [
  {
    title: 'Starter',
    desc: 'For freelancers who work with multiple clients',
    value: 'starter',
    icon: {
      icon: 'tabler-rocket',
      size: '28',
    },
  },
  {
    title: 'Personal',
    desc: 'Join our talented community of talented digital agencies',
    value: 'personal',
    icon: {
      icon: 'tabler-star',
      size: '28',
    },
  },
  {
    title: 'Enterprise',
    desc: 'Team plan for free upto 15 seats',
    value: 'enterprise',
    icon: {
      icon: 'tabler-crown',
      size: '28',
    },
  },
]

const selectedRadio = ref('starter')
<\/script>

<template>
  <CustomRadiosWithIcon
    v-model:selected-radio="selectedRadio"
    :radio-content="radioContent"
    :grid-column="{ sm: '4', cols: '12' }"
  />
</template>
`},fe={ts:`<script setup lang="ts">
import bg1 from '@images/pages/custom-radio-img-1.png'
import bg2 from '@images/pages/custom-radio-img-2.png'
import bg3 from '@images/pages/custom-radio-img-3.png'

const radioContent: { bgImage: string; value: string }[] = [
  {
    bgImage: bg1,
    value: 'basic',
  },
  {
    bgImage: bg2,
    value: 'premium',
  },
  {
    bgImage: bg3,
    value: 'enterprise',
  },
]

const selectedRadio = ref('basic')
<\/script>

<template>
  <CustomRadiosWithImage
    v-model:selected-radio="selectedRadio"
    :radio-content="radioContent"
    :grid-column="{ sm: '4', cols: '12' }"
  />
</template>
`,js:`<script setup>
import bg1 from '@images/pages/custom-radio-img-1.png'
import bg2 from '@images/pages/custom-radio-img-2.png'
import bg3 from '@images/pages/custom-radio-img-3.png'

const radioContent = [
  {
    bgImage: bg1,
    value: 'basic',
  },
  {
    bgImage: bg2,
    value: 'premium',
  },
  {
    bgImage: bg3,
    value: 'enterprise',
  },
]

const selectedRadio = ref('basic')
<\/script>

<template>
  <CustomRadiosWithImage
    v-model:selected-radio="selectedRadio"
    :radio-content="radioContent"
    :grid-column="{ sm: '4', cols: '12' }"
  />
</template>
`},Oe=p({__name:"custom-input",setup(m){return(l,e)=>{const u=ge,s=E,o=be,i=ae,t=ne,j=Z,D=q;return a(),r(y,null,{default:n(()=>[c(b,{cols:"12",md:"6"},{default:n(()=>[c(s,{title:"Custom Radios",code:ke},{default:n(()=>[c(u)]),_:1},8,["code"])]),_:1}),c(b,{cols:"12",md:"6"},{default:n(()=>[c(s,{title:"Custom Checkboxes",code:_e},{default:n(()=>[c(o)]),_:1},8,["code"])]),_:1}),c(b,{cols:"12",md:"6"},{default:n(()=>[c(s,{title:"Custom Radios With Icon",code:xe},{default:n(()=>[c(i)]),_:1},8,["code"])]),_:1}),c(b,{cols:"12",md:"6"},{default:n(()=>[c(s,{title:"Custom Checkboxes With Icon",code:he},{default:n(()=>[c(t)]),_:1},8,["code"])]),_:1}),c(b,{cols:"12",md:"6"},{default:n(()=>[c(s,{title:"Custom Radios With Image",code:fe},{default:n(()=>[c(j)]),_:1},8,["code"])]),_:1}),c(b,{cols:"12",md:"6"},{default:n(()=>[c(s,{title:"Custom Checkboxes With Image",code:Ce},{default:n(()=>[c(D)]),_:1},8,["code"])]),_:1})]),_:1})}}});export{Oe as default};
