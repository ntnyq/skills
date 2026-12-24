# Editable dialog

This Vue 3.5 and Element Plus 2.11 example uses a default parent model.
The wrapper owns the mount target, so it forwards only the supported width
and disables automatic attribute inheritance. For a named parent model,
change the outer macro to `defineModel<boolean>('visible', { required: true })`
and keep the inner binding unchanged.

```vue
<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { ElButton, ElDialog, ElForm, ElFormItem, ElInput } from 'element-plus'
import type { FormInstance } from 'element-plus'

defineOptions({
  inheritAttrs: false,
})

type SaveResult =
  | { ok: true }
  | { ok: false; fields?: { display_name?: string }; message?: string }

interface Props {
  /**
   * Name at the start of this edit.
   */
  initialName: string
  /**
   * Resolves with a field or form error when the server rejects the change.
   */
  save: (name: string) => Promise<SaveResult>
  /**
   * Width is the only configurable dialog option.
   */
  dialogProps?: { width?: string }
}

const props = defineProps<Props>()
const emit = defineEmits<{
  saved: [name: string]
}>()
const isVisible = defineModel<boolean>({ required: true })

const form = ref<FormInstance>()
const draft = reactive({ name: '' })
const busy = ref(false)
const nameError = ref('')
const formError = ref('')

let original = ''
let opener: HTMLElement | null = null
let session = 0

watch(
  isVisible,
  visible => {
    session++
    if (!visible) return
    opener =
      typeof document !== 'undefined'
      && document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    original = props.initialName
    draft.name = original
    busy.value = false
    clearErrors()
  },
  { immediate: true },
)

function clearErrors() {
  nameError.value = ''
  formError.value = ''
  form.value?.clearValidate()
}

function confirmClose(done: () => void) {
  if (busy.value) return
  if (draft.name === original || window.confirm('Discard changes?')) done()
}

function cancel() {
  confirmClose(() => {
    isVisible.value = false
  })
}

function restoreFocus() {
  // The closed event can precede the parent's model update.
  requestAnimationFrame(() => {
    if (!isVisible.value && opener?.isConnected) opener.focus()
  })
}

async function submit() {
  if (busy.value || !form.value) return
  const current = session
  busy.value = true
  clearErrors()
  try {
    const valid = await form.value.validate().catch(() => false)
    if (!valid || current !== session || !isVisible.value) return
    const name = draft.name
    const result = await props.save(name)
    if (current !== session || !isVisible.value) return
    if (!result.ok) {
      nameError.value = result.fields?.display_name ?? ''
      formError.value = result.message || (nameError.value ? '' : 'Save failed')
      return
    }
    original = name
    isVisible.value = false
    emit('saved', name)
  } catch {
    if (current === session) formError.value = 'Save failed. Try again.'
  } finally {
    if (current === session) busy.value = false
  }
}
</script>

<template>
  <ElDialog
    v-model="isVisible"
    title="Edit name"
    :width="props.dialogProps?.width"
    append-to-body
    align-center
    :before-close="confirmClose"
    @closed="restoreFocus"
  >
    <ElForm
      ref="form"
      :model="draft"
      @submit.prevent="submit"
    >
      <ElFormItem
        label="Name"
        prop="name"
        :rules="[{ required: true, whitespace: true, message: 'Enter a name' }]"
        :error="nameError"
      >
        <ElInput
          v-model="draft.name"
          :disabled="busy"
          @input="clearErrors"
        />
      </ElFormItem>
      <p
        v-if="formError"
        role="alert"
      >
        {{ formError }}
      </p>
    </ElForm>
    <template #footer>
      <ElButton
        :disabled="busy"
        @click="cancel"
      >
        <span>Cancel</span>
      </ElButton>
      <ElButton
        type="primary"
        :loading="busy"
        @click="submit"
      >
        <span>Save</span>
      </ElButton>
    </template>
  </ElDialog>
</template>
```

Test with a focused opener and a parent using `<DialogEdit v-model="isVisible" ... />`.
Pass `appendTo: '#overlay'` alongside a supported width and verify the dialog
mounts in the body. Reject blank input, submit twice during validation, return
a server error for `display_name`, correct the input and retry. Check that
only success emits `saved`. Decline and accept discard from the footer, icon,
backdrop and Escape. After close check the opener, then reopen for another
record and verify the draft and errors are fresh.
