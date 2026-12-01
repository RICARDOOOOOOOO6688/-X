<script setup>
import { ref } from "vue";
import DisclaimerGate from "../../../shared/components/DisclaimerGate.vue";

const accepted = ref(false);
</script>

<template>
  <DisclaimerGate
    v-if="!accepted"
    title="就医指导 · 免责声明"
    @accept="accepted = true"
  >
    <p>
      本平台「就医指导」模块仅提供就诊准备与信息参考，<strong>不提供医学诊断、治疗建议或用药指导</strong>。
    </p>
    <p><strong>使用前请了解：</strong></p>
    <ul>
      <li>平台内容不能替代专业医生的面诊、检查与评估。</li>
      <li>医院、科室、门诊及预约信息请以医疗机构官方发布为准。</li>
      <li>请勿仅依据本平台内容自行诊断、用药或延误就医。</li>
      <li>如孩子出现明显不适或紧急情况，请立即前往正规医疗机构就诊。</li>
    </ul>
    <p>
      本模块仍在完善中，部分医疗资源信息尚待核实；上线内容会持续更新并标注来源。
    </p>
    <p>
      点击下方勾选并进入，即表示你已理解并同意以上说明。
    </p>
  </DisclaimerGate>

  <template v-else>
    <section class="module-heading">
      <div class="eyebrow">MODULE 03</div>
      <h1>就医指导</h1>
      <p>帮助家长做好就诊准备。具体医院、科室和预约信息上线前需要逐项核实。</p>
    </section>
    <section class="content-panel">
      <span class="status-label">建设中 · 原型占位</span>
      <h2>就诊前可以准备什么？</h2>
      <ul class="task-list">
        <li>记录孩子在家庭、学校等不同场景中的具体表现</li>
        <li>整理行为出现的时间、频率及对日常生活的影响</li>
        <li>准备既往就诊记录及相关评估材料（如有）</li>
        <li>向医疗机构确认适合的就诊科室与预约要求</li>
      </ul>
      <div class="notice-box notice-warning">
        本模块不替代医生诊疗意见；医院和门诊信息须以医疗机构官方发布为准。
      </div>
    </section>
  </template>
</template>
