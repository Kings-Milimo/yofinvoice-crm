<script lang="ts" setup>
import { toast } from "vue3-toastify";
import "vue3-toastify/dist/index.css";
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { defineEmits, defineProps } from 'vue'

const props = defineProps<Props>()
const emit = defineEmits<Emit>()
const router = useRouter()

interface Emit {
  (e: 'update:isDialogVisible', value: boolean): void
}

interface Props {
  isDialogVisible: boolean
}

definePage({
  meta: {
    action: 'manage',
    subject: 'Manage Countries',
  },
})

const formData = ref({
  name: '',
  iso2: '',  
})

const onSubmit = async () => {
  try {
    await $api('/countries', {
      method: 'POST',
      body: formData.value,
    });

    toast.success('Country added successfully!', {
      position: toast.POSITION.TOP_RIGHT,
    });

    setTimeout(() => {
      nextTick(() => {
        router.go(0);
      });
    }, 3000); 

    emit('update:isDialogVisible', false);
  } catch (error) {
    console.error('Add failed:', error);
    toast.error('Failed to add country. Please try again.', {
      position: toast.POSITION.TOP_RIGHT,
    });
  }
};

</script>

<template>
  <VDialog
    :model-value="props.isDialogVisible"
    max-width="500"
    @update:model-value="emit('update:isDialogVisible', $event)"
  >
    <DialogCloseBtn @click="emit('update:isDialogVisible', false)" />
    <VCard>
      <VCardItem>
        <VRow class="pa-4">
          <VCol cols="12">
            <h6 class="text-h6 font-weight-medium mb-2">
              Add New Country
            </h6>
          </VCol>

          <VCol cols="12">
            <AppTextField
              v-model="formData.name"
              placeholder="Country Name"
              label="Country Name"
              class="mb-4"
            />
          </VCol>

          <VCol cols="12">
            <AppTextField
              v-model="formData.iso2"
              placeholder="Country Code (iso2)"
              label="Country Code (iso2)"
              class="mb-4"
            />
          </VCol>

          <VCol cols="12">
            <VBtn
              color="success"
              @click="onSubmit"
            >
              Submit
            </VBtn>
          </VCol>
        </VRow>
      </VCardItem>
    </VCard>
  </VDialog>
</template>
