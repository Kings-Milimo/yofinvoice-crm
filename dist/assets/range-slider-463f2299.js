import{m as ee,u as le,a as ae,V as te,b as E,g as H}from"./VSliderTrack-b62135b8.js";import{m as se,V as K}from"./VInput-e7c59d9d.js";import{m as oe,u as ne,V as ue}from"./form-5215b4f2.js";import{aH as re,aK as ie,r as V,bR as de,aS as ce,a5 as q,aM as me,b as a,F as pe,t as ve,d as S,o as R,h as k,p as w,a3 as x,f as i,a1 as fe,e as d,x as v}from"./index-756ee375.js";import{_ as be}from"./AppCardCode.vue_vue_type_style_index_0_lang-672e5ef2.js";import{a as $,V as Ve}from"./VRow-c9d24794.js";import"./VImg-6937f96a.js";import"./constants-c060b6d7.js";import"./VCard-1c01355b.js";import"./createSimpleFunctional-4adecfb2.js";import"./VAvatar-e5cd807b.js";import"./VCardText-07410a85.js";import"./VDivider-32983ed4.js";/* empty css              */const _e=re({...oe(),...se(),...ee(),strict:Boolean,modelValue:{type:Array,default:()=>[0,0]}},"VRangeSlider"),y=ie()({name:"VRangeSlider",props:_e(),emits:{"update:focused":e=>!0,"update:modelValue":e=>!0,end:e=>!0,start:e=>!0},setup(e,s){let{slots:n,emit:o}=s;const l=V(),u=V(),g=V(),{rtlClasses:j}=de();function I(c){if(!l.value||!u.value)return;const f=H(c,l.value.$el,e.direction),m=H(c,u.value.$el,e.direction),r=Math.abs(f),p=Math.abs(m);return r<p||r===p&&f<0?l.value.$el:u.value.$el}const B=le(e),t=ce(e,"modelValue",void 0,c=>c!=null&&c.length?c.map(f=>B.roundValue(f)):[0,0]),{activeThumbRef:b,hasLabels:G,max:L,min:z,mousePressed:J,onSliderMousedown:Q,onSliderTouchstart:X,position:A,trackContainerRef:Z}=ae({props:e,steps:B,onSliderStart:()=>{o("start",t.value)},onSliderEnd:c=>{var r;let{value:f}=c;const m=b.value===((r=l.value)==null?void 0:r.$el)?[f,t.value[1]]:[t.value[0],f];!e.strict&&m[0]<m[1]&&(t.value=m),o("end",t.value)},onSliderMove:c=>{var p,_,D,T;let{value:f}=c;const[m,r]=t.value;!e.strict&&m===r&&m!==z.value&&(b.value=f>m?(p=u.value)==null?void 0:p.$el:(_=l.value)==null?void 0:_.$el,(D=b.value)==null||D.focus()),b.value===((T=l.value)==null?void 0:T.$el)?t.value=[Math.min(f,r),r]:t.value=[m,Math.max(m,f)]},getActiveThumb:I}),{isFocused:M,focus:N,blur:O}=ne(e),W=q(()=>A(t.value[0])),Y=q(()=>A(t.value[1]));return me(()=>{const[c,f]=K.filterProps(e),m=!!(e.label||n.label||n.prepend);return a(K,ve({class:["v-slider","v-range-slider",{"v-slider--has-labels":!!n["tick-label"]||G.value,"v-slider--focused":M.value,"v-slider--pressed":J.value,"v-slider--disabled":e.disabled},j.value,e.class],style:e.style,ref:g},c,{focused:M.value}),{...n,prepend:m?r=>{var p,_;return a(pe,null,[((p=n.label)==null?void 0:p.call(n,r))??(e.label?a(ue,{class:"v-slider__label",text:e.label},null):void 0),(_=n.prepend)==null?void 0:_.call(n,r)])}:void 0,default:r=>{var D,T;let{id:p,messagesId:_}=r;return a("div",{class:"v-slider__container",onMousedown:Q,onTouchstartPassive:X},[a("input",{id:`${p.value}_start`,name:e.name||p.value,disabled:!!e.disabled,readonly:!!e.readonly,tabindex:"-1",value:t.value[0]},null),a("input",{id:`${p.value}_stop`,name:e.name||p.value,disabled:!!e.disabled,readonly:!!e.readonly,tabindex:"-1",value:t.value[1]},null),a(te,{ref:Z,start:W.value,stop:Y.value},{"tick-label":n["tick-label"]}),a(E,{ref:l,"aria-describedby":_.value,focused:M&&b.value===((D=l.value)==null?void 0:D.$el),modelValue:t.value[0],"onUpdate:modelValue":h=>t.value=[h,t.value[1]],onFocus:h=>{var C,F,P,U;N(),b.value=(C=l.value)==null?void 0:C.$el,t.value[0]===t.value[1]&&t.value[1]===z.value&&h.relatedTarget!==((F=u.value)==null?void 0:F.$el)&&((P=l.value)==null||P.$el.blur(),(U=u.value)==null||U.$el.focus())},onBlur:()=>{O(),b.value=void 0},min:z.value,max:t.value[1],position:W.value},{"thumb-label":n["thumb-label"]}),a(E,{ref:u,"aria-describedby":_.value,focused:M&&b.value===((T=u.value)==null?void 0:T.$el),modelValue:t.value[1],"onUpdate:modelValue":h=>t.value=[t.value[0],h],onFocus:h=>{var C,F,P,U;N(),b.value=(C=u.value)==null?void 0:C.$el,t.value[0]===t.value[1]&&t.value[0]===L.value&&h.relatedTarget!==((F=l.value)==null?void 0:F.$el)&&((P=u.value)==null||P.$el.blur(),(U=l.value)==null||U.$el.focus())},onBlur:()=>{O(),b.value=void 0},min:t.value[0],max:L.value,position:Y.value},{"thumb-label":n["thumb-label"]})])}})}),{}}}),ge=S({__name:"DemoRangeSliderVertical",setup(e){const s=V([20,40]);return(n,o)=>(R(),k(y,{modelValue:w(s),"onUpdate:modelValue":o[0]||(o[0]=l=>x(s)?s.value=l:null),direction:"vertical"},null,8,["modelValue"]))}}),he=S({__name:"DemoRangeSliderThumbLabel",setup(e){const s=["Winter","Spring","Summer","Fall"],n=["tabler-snowflake","tabler-leaf","tabler-flame","tabler-droplet"],o=V([1,2]);return(l,u)=>(R(),k(y,{modelValue:w(o),"onUpdate:modelValue":u[0]||(u[0]=g=>x(o)?o.value=g:null),tick:s,min:"0",max:"3",step:1,"show-ticks":"always","thumb-label":"","tick-size":"4"},{"thumb-label":i(({modelValue:g})=>[a(fe,{icon:n[g]},null,8,["icon"])]),_:1},8,["modelValue"]))}}),Se=S({__name:"DemoRangeSliderStep",setup(e){const s=V([20,40]);return(n,o)=>(R(),k(y,{modelValue:w(s),"onUpdate:modelValue":o[0]||(o[0]=l=>x(s)?s.value=l:null),step:"10"},null,8,["modelValue"]))}}),Re=S({__name:"DemoRangeSliderColor",setup(e){const s=V([10,60]);return(n,o)=>(R(),k(y,{modelValue:w(s),"onUpdate:modelValue":o[0]||(o[0]=l=>x(s)?s.value=l:null),color:"success","track-color":"warning"},null,8,["modelValue"]))}}),ke=S({__name:"DemoRangeSliderDisabled",setup(e){const s=V([30,60]);return(n,o)=>(R(),k(y,{modelValue:w(s),"onUpdate:modelValue":o[0]||(o[0]=l=>x(s)?s.value=l:null),disabled:"",label:"Disabled"},null,8,["modelValue"]))}}),$e=S({__name:"DemoRangeSliderBasic",setup(e){const s=V([10,60]);return(n,o)=>(R(),k(y,{modelValue:w(s),"onUpdate:modelValue":o[0]||(o[0]=l=>x(s)?s.value=l:null)},null,8,["modelValue"]))}}),we={ts:`<script setup lang="ts">
const sliderValues = ref([10, 60])
<\/script>

<template>
  <VRangeSlider v-model="sliderValues" />
</template>
`,js:`<script setup>
const sliderValues = ref([
  10,
  60,
])
<\/script>

<template>
  <VRangeSlider v-model="sliderValues" />
</template>
`},xe={ts:`<script lang="ts" setup>
const sliderValues = ref([10, 60])
<\/script>

<template>
  <VRangeSlider
    v-model="sliderValues"
    color="success"
    track-color="warning"
  />
</template>
`,js:`<script setup>
const sliderValues = ref([
  10,
  60,
])
<\/script>

<template>
  <VRangeSlider
    v-model="sliderValues"
    color="success"
    track-color="warning"
  />
</template>
`},ye={ts:`<script lang="ts" setup>
const slidersValues = ref([30, 60])
<\/script>

<template>
  <VRangeSlider
    v-model="slidersValues"
    disabled
    label="Disabled"
  />
</template>
`,js:`<script setup>
const slidersValues = ref([
  30,
  60,
])
<\/script>

<template>
  <VRangeSlider
    v-model="slidersValues"
    disabled
    label="Disabled"
  />
</template>
`},De={ts:`<script lang="ts" setup>
const sliderValues = ref([20, 40])
<\/script>

<template>
  <VRangeSlider
    v-model="sliderValues"
    step="10"
  />
</template>
`,js:`<script setup>
const sliderValues = ref([
  20,
  40,
])
<\/script>

<template>
  <VRangeSlider
    v-model="sliderValues"
    step="10"
  />
</template>
`},Te={ts:`<script lang="ts" setup>
const seasons = ['Winter', 'Spring', 'Summer', 'Fall']
const icons = ['tabler-snowflake', 'tabler-leaf', 'tabler-flame', 'tabler-droplet']
const sliderValues = ref([1, 2])
<\/script>

<template>
  <VRangeSlider
    v-model="sliderValues"
    :tick="seasons"
    min="0"
    max="3"
    :step="1"
    show-ticks="always"
    thumb-label
    tick-size="4"
  >
    <template #thumb-label="{ modelValue }">
      <VIcon :icon="icons[modelValue]" />
    </template>
  </VRangeSlider>
</template>
`,js:`<script setup>
const seasons = [
  'Winter',
  'Spring',
  'Summer',
  'Fall',
]

const icons = [
  'tabler-snowflake',
  'tabler-leaf',
  'tabler-flame',
  'tabler-droplet',
]

const sliderValues = ref([
  1,
  2,
])
<\/script>

<template>
  <VRangeSlider
    v-model="sliderValues"
    :tick="seasons"
    min="0"
    max="3"
    :step="1"
    show-ticks="always"
    thumb-label
    tick-size="4"
  >
    <template #thumb-label="{ modelValue }">
      <VIcon :icon="icons[modelValue]" />
    </template>
  </VRangeSlider>
</template>
`},Ce={ts:`<script lang="ts" setup>
const sliderValues = ref([20, 40])
<\/script>

<template>
  <VRangeSlider
    v-model="sliderValues"
    direction="vertical"
  />
</template>
`,js:`<script setup>
const sliderValues = ref([
  20,
  40,
])
<\/script>

<template>
  <VRangeSlider
    v-model="sliderValues"
    direction="vertical"
  />
</template>
`},Fe=d("p",null,[v("The "),d("code",null,"v-slider"),v(" component is a better visualization of the number input.")],-1),Pe=d("p",null,[v("You cannot interact with "),d("code",null,"disabled"),v(" sliders.")],-1),Ue=d("p",null,[v("Use "),d("code",null,"color"),v(" prop to the sets the slider color. "),d("code",null,"track-color"),v(" prop to sets the color of slider's unfilled track.")],-1),Be=d("p",null,[d("code",null,"v-range-slider"),v(" can have steps other than 1. This can be helpful for some applications where you need to adjust values with more or less accuracy.")],-1),Me=d("p",null,[v(" Using the "),d("code",null,"tick-labels"),v(" prop along with the "),d("code",null,"thumb-label"),v(" slot, you can create a very customized solution. ")],-1),je=d("p",null,[v("You can use the "),d("code",null,"vertical"),v(" prop to switch sliders to a vertical orientation. If you need to change the height of the slider, use css.")],-1),Qe=S({__name:"range-slider",setup(e){return(s,n)=>{const o=$e,l=be,u=ke,g=Re,j=Se,I=he,B=ge;return R(),k(Ve,null,{default:i(()=>[a($,{cols:"12",md:"6"},{default:i(()=>[a(l,{title:"Basic",code:we},{default:i(()=>[Fe,a(o)]),_:1},8,["code"])]),_:1}),a($,{cols:"12",md:"6"},{default:i(()=>[a(l,{title:"Disabled",code:ye},{default:i(()=>[Pe,a(u)]),_:1},8,["code"])]),_:1}),a($,{cols:"12",md:"6"},{default:i(()=>[a(l,{title:"Color",code:xe},{default:i(()=>[Ue,a(g)]),_:1},8,["code"])]),_:1}),a($,{cols:"12",md:"6"},{default:i(()=>[a(l,{title:"Step",code:De},{default:i(()=>[Be,a(j)]),_:1},8,["code"])]),_:1}),a($,{cols:"12",md:"6"},{default:i(()=>[a(l,{title:"Thumb label",code:Te},{default:i(()=>[Me,a(I)]),_:1},8,["code"])]),_:1}),a($,{cols:"12",md:"6"},{default:i(()=>[a(l,{title:"Vertical",code:Ce},{default:i(()=>[je,a(B)]),_:1},8,["code"])]),_:1})]),_:1})}}});export{Qe as default};
