<script lang="ts" setup>
import { computed, ref } from 'vue'
import { VDataTableServer } from 'vuetify/labs/VDataTable'

// import { headers } from '@/views/notifications'
import { useRoute } from 'vue-router'
import { paginationMeta } from '@api-utils/paginationMeta'

// Define Page Metadata
definePage({
  meta: {
    action: 'manage',
    subject: 'View Tasks',
    authenticatedOnly: true,
  },
})

const route = useRoute()
const newStatus = route.query.status || ''

interface TableHeader {
  title: string
  key: string
  sortable?: boolean
}

const headers: TableHeader[] = [
  { title: 'Title', key: 'title' },
  { title: 'Status', key: 'status' },
  { title: 'Priority', key: 'priority' },
  { title: 'Created At', key: 'created_at' },
  { title: 'Due Date', key: 'due_date' },
  { title: 'Action', key: 'actions' },
]

// State Variables
const searchQuery = ref('')
const selectedStatus = ref(newStatus || '')
const selectedPriority = ref('')
const selectedDueDate = ref('')

// Data Table Options
const itemsPerPage = ref(10)
const page = ref(1)
const sortBy = ref()
const orderBy = ref()

// Update Data Table Options
const updateOptions = (options: any) => {
  page.value = options.page
  sortBy.value = options.sortBy[0]?.key
  orderBy.value = options.sortBy[0]?.order
}

// Success and Error Messages for Snackbar
const successMessage = ref('')
const errorMessage = ref('')
const showSuccess = ref(false)
const showError = ref(false)

const status = ref([
  { title: 'Active', value: 'active' },
  { title: 'Inactive', value: 'inactive' },
  { title: 'Completed', value: 'completed' },
  { title: 'Closed', value: 'closed' },
])

const priorities = ref([
  { title: 'Immediate', value: 'immediate' },
  { title: 'Low', value: 'low' },
  { title: 'Medium', value: 'medium' },
  { title: 'High', value: 'high' },
])

// Fetch Notifications
const { data: tasksData, execute: fetchNotifications } = await useApi<any>(createUrl('/tasks', {
  query: {
    q: searchQuery,
    status: selectedStatus,
    priority: selectedPriority,
    due_date: selectedDueDate,
    itemsPerPage,
    page,
    sortBy,
    orderBy,
  },
}))

const tasks = computed(() => tasksData.value.data)
const metaData = computed(() => tasksData.value.meta)

page.value = metaData.value.current_page
itemsPerPage.value = metaData.value.per_page

const totalTasks = computed(() => metaData.value.total)

// Determine Status Color
const resolveUserStatusVariant = (taskStatus: string) => {
  const statusLowerCase = taskStatus.toLowerCase()

  switch (statusLowerCase) {
    case 'active':
      return 'success'
      break;
    case 'inactive':
      return 'danger'
      break
    case 'completed':
      return 'warning'
      break
    case 'closed':
      return 'secondary'
      break
    default:
      return 'secondary'
      break;
  }
}

const resolvePriorityVariant = (taskStatus: string) => {
  const statusLowerCase = taskStatus.toLowerCase()

  switch (statusLowerCase) {
    case 'immediate':
      return 'danger'
      break;
    case 'high':
      return 'warning'
      break
    case 'low':
      return 'secondary'
      break
    case 'medium':
      return 'primary'
      break
    default:
      return 'secondary'
      break;
  }
}

fetchNotifications()

const showAddTaskModal = ref(false)

const form = ref({
  id: '',
  title: '',
  priority: '',
  dueDate: '',
  status: '',
  description: '',
})

const submitTask = async () => {
  try {
    await $api('/tasks', {
      method: 'POST',
      body: form.value,
    })
    showAddTaskModal.value = false
    form.value = {
      id: '',
      title: '',
      priority: '',
      dueDate: '',
      status: '',
      description: '',
    }
    showSuccess.value = true
    successMessage.value = 'Task added successfully!'

    // Fetch updated tasks after adding a new task
    await fetchNotifications()
  }
  catch (error) {
    showError.value = true
    errorMessage.value = 'Error adding task. Please try again.'
    console.error('Error adding task:', error)
  }
}

const showEditTaskModal = ref(false)

const editTask = (task: any) => {
  // Logic to edit the task
  form.value = {
    id: task.id,
    title: task.title,
    priority: task.priority,
    dueDate: task.due_date,
    status: task.status,
    description: task.description,
  }
  showEditTaskModal.value = true
}

// Submit edited task
const submitEditedTask = async () => {
  try {
    await $api(`/tasks/${form.value.id}`, {
      method: 'PUT',
      body: form.value,
    })
    showEditTaskModal.value = false
    form.value = {
      id: '',
      title: '',
      priority: '',
      dueDate: '',
      status: '',
      description: '',
    }
    showSuccess.value = true
    successMessage.value = 'Task edited successfully!'

    // Fetch updated tasks after editing a task
    await fetchNotifications()
  }
  catch (error) {
    showError.value = true
    errorMessage.value = 'Error editing task. Please try again.'
    console.error('Error editing task:', error)
  }
}

const showViewTaskModal = ref(false)

// Additional Task Details
const createdAt = ref('')
const updatedAt = ref('')

const viewTask = (task: any) => {
  // Logic to view the task
  form.value = {
    id: task.id,
    title: task.title,
    priority: task.priority,
    dueDate: task.due_date,
    status: task.status,
    description: task.description,
  }

  createdAt.value = task.created_at
  updatedAt.value = task.updated_at

  showViewTaskModal.value = true
}

// Mark a task as closed
const closeTask = async (taskId: string) => {
  try {
    await $api(`/tasks/${taskId}/close`, {
      method: 'PATCH',
      body: { status: 'Closed' },
    })
    showSuccess.value = true
    successMessage.value = 'Task closed successfully!'

    // Fetch updated tasks after closing a task
    await fetchNotifications()
  }
  catch (error) {
    console.error('Error closing task:', error)
  }
}

// Delete Task
const deleteTask = async (taskId: string) => {
  try {
    await $api(`/tasks/${taskId}`, {
      method: 'DELETE',
    })
    showSuccess.value = true
    successMessage.value = 'Task deleted successfully!'

    // Fetch updated tasks after deleting a task
    await fetchNotifications()
  }
  catch (error) {
    showError.value = true
    errorMessage.value = 'Error deleting task. Please try again.'
    console.error('Error deleting task:', error)
  }
}
</script>

<template>
  <VSnackbar
    v-model="showSuccess"
    color="success"
    location="top end"
    variant="flat"
  >
    {{ successMessage }}
  </VSnackbar>
  <VSnackbar
    v-model="showError"
    color="error"
    location="top end"
    variant="flat"
  >
    {{ errorMessage }}
  </VSnackbar>
  <section>
    <h4 class="text-h4 text-high-emphasis mb-1">
      All Tasks
    </h4>
    <VCard class="mb-6">
      <VCardText class="d-flex justify-space-between py-2">
        <VRow>
          <div class="app-user-search-filter d-flex align-center flex-wrap gap-4">
            <!-- 👉 Search  -->
            <div class="d-flex flex-wrap gap-4">
              <div class="d-flex align-center">
                <AppTextField
                  v-model="searchQuery"
                  class="me-3"
                  density="compact"
                  placeholder="Search"
                  style="inline-size: 200px;"
                />
                <AppSelect
                  v-model="selectedStatus"
                  class="me-3"
                  :items="status"
                  clear-icon="tabler-x"
                  clearable
                  placeholder="Status"
                  style="inline-size: 200px;"
                />
                <AppSelect
                  v-model="selectedPriority"
                  class="me-3"
                  :items="priorities"
                  clear-icon="tabler-x"
                  clearable
                  placeholder="Priority"
                  style="inline-size: 200px;"
                />
                <AppTextField
                  v-model="selectedDueDate"
                  class="me-3"
                  density="compact"
                  placeholder="Due Date"
                  style="inline-size: 200px;"
                  type="date"
                  clearable
                />
              </div>
            </div>
          </div>
        </VRow>
        <VBtn @click="showAddTaskModal = true">
          Add Task
        </VBtn>
        <VDialog
          v-model="showAddTaskModal"
          :width="$vuetify.display.smAndDown ? 'auto' : 677"
        >
          <!-- Dialog close btn -->
          <DialogCloseBtn @click="showAddTaskModal = false" />

          <VCard class="pa-sm-8 pa-5">
            <VCardItem class="text-center">
              <VCardTitle class="text-h3 mb-3">
                Add Task
              </VCardTitle>
            </VCardItem>

            <VCardText>
              <!-- 👉 Form -->
              <VForm
                class="mt-6"
                @submit.prevent="submitTask"
              >
                <VRow>
                  <VCol
                    cols="12"
                    md="6"
                  >
                    <label for="Title">
                      Title
                      <span style="color: red">*</span>
                    </label>
                    <VTextField
                      v-model="form.title"
                      variant="outlined"
                      required
                      placeholder="Enter task title"
                    />
                  </VCol>
                  <VCol
                    cols="12"
                    md="6"
                  >
                    <label for="Priority">
                      Priority
                      <span style="color: red">*</span>
                    </label>
                    <AppSelect
                      v-model="form.priority"
                      variant="outlined"
                      :items="['Immediate', 'Low', 'Medium', 'High']"
                      required
                    />
                  </VCol>

                  <VCol
                    cols="12"
                    md="6"
                  >
                    <label for="Due Date">
                      Expected Completion Date
                      <span style="color: red">*</span>
                    </label>
                    <VTextField
                      v-model="form.dueDate"
                      variant="outlined"
                      type="date"
                      required
                    />
                  </VCol>
                  <VCol
                    cols="12"
                    md="6"
                  >
                    <label for="Status">
                      Status
                      <span style="color: red">*</span>
                    </label>
                    <AppSelect
                      v-model="form.status"
                      variant="outlined"
                      :items="['Active', 'Inactive', 'Completed', 'Closed']"
                      required
                    />
                  </VCol>
                  <VCol
                    cols="12"
                    md="12"
                    class="d-flex flex-column gap-2"
                  >
                    <label for="Description">
                      Description
                      <span style="color: red">*</span>
                    </label>
                    <textarea
                      v-model="form.description"
                      rows="4"
                      style=" padding: 4px;border: 1px solid #ccc; border-radius: 5px;"
                      required
                    />
                  </VCol>

                  <!-- 👉 Submit and Cancel -->
                  <VCol
                    class="d-flex flex-wrap justify-center gap-4"
                    cols="12"
                  >
                    <VBtn type="submit">
                      Submit
                    </VBtn>

                    <VBtn
                      color="secondary"
                      variant="tonal"
                      @click="showAddTaskModal = false"
                    >
                      Cancel
                    </VBtn>
                  </VCol>
                </VRow>
              </VForm>
            </VCardText>
          </VCard>
        </VDialog>
      </VCardText>
    </VCard>
    <VSpacer />
    <VCard>
      <!-- Form to edit a task -->
      <VDialog
        v-model="showEditTaskModal"
        :width="$vuetify.display.smAndDown ? 'auto' : 677"
      >
        <!-- Dialog close btn -->
        <DialogCloseBtn @click="showEditTaskModal = false" />

        <VCard class="pa-sm-8 pa-5">
          <VCardItem class="text-center">
            <VCardTitle class="text-h3 mb-3">
              Edit Task
            </VCardTitle>
          </VCardItem>

          <VCardText>
            <!-- 👉 Form -->
            <VForm
              class="mt-6"
              @submit.prevent="submitEditedTask"
            >
              <VRow>
                <VCol
                  cols="12"
                  md="6"
                >
                  <label for="Title">
                    Title
                    <span style="color: red">*</span>
                  </label>
                  <VTextField
                    v-model="form.title"
                    variant="outlined"
                    required
                    placeholder="Enter task title"
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <label for="Priority">
                    Priority
                    <span style="color: red">*</span>
                  </label>
                  <AppSelect
                    v-model="form.priority"
                    variant="outlined"
                    :items="['Immediate', 'Low', 'Medium', 'High']"
                    required
                  />
                </VCol>

                <VCol
                  cols="12"
                  md="6"
                >
                  <label for="Due Date">
                    Expected Completion Date
                    <span style="color: red">*</span>
                  </label>
                  <VTextField
                    v-model="form.dueDate"
                    variant="outlined"
                    type="date"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="6"
                >
                  <label for="Status">
                    Status
                    <span style="color: red">*</span>
                  </label>
                  <AppSelect
                    v-model="form.status"
                    variant="outlined"
                    :items="['Active', 'Inactive', 'Completed', 'Closed']"
                    required
                  />
                </VCol>
                <VCol
                  cols="12"
                  md="12"
                  class="d-flex flex-column gap-2"
                >
                  <label for="Description">
                    Description
                  </label>
                  <textarea
                    v-model="form.description"
                    rows="4"
                    style=" padding: 4px;border: 1px solid #ccc; border-radius: 5px;"
                    required
                  />
                </VCol>

                <!-- 👉 Submit and Cancel -->
                <VCol
                  class="d-flex flex-wrap justify-center gap-4"
                  cols="12"
                >
                  <VBtn type="submit">
                    Submit
                  </VBtn>

                  <VBtn
                    color="secondary"
                    variant="tonal"
                    @click="showEditTaskModal = false"
                  >
                    Cancel
                  </VBtn>
                </VCol>
              </VRow>
            </VForm>
          </VCardText>
        </VCard>
      </VDialog>

      <!-- View Task Dialog -->
      <VDialog
        v-model="showViewTaskModal"
        :width="$vuetify.display.smAndDown ? 'auto' : 677"
      >
        <!-- Dialog close btn -->
        <DialogCloseBtn @click="showViewTaskModal = false" />

        <VCard class="pa-sm-8 pa-5">
          <VCardItem class="text-center">
            <VCardTitle class="text-h3 mb-3">
              {{ form.title }} Task Details
            </VCardTitle>
          </VCardItem>

          <VCardText>
            <!-- 👉 Task Details -->
            <div>
              <VRow>
                <VCol
                  cols="12"
                  md="4"
                >
                  <p>
                    <strong>Priority:</strong>
                    <VChip
                      :color="resolvePriorityVariant(form.priority)"
                      class="text-capitalize"
                      size="small"
                    >
                      {{ form.priority }}
                    </VChip>
                  </p>
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <p><strong>Created On:</strong> {{ formatDate(createdAt) }}</p>
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <p><strong>Due Date:</strong> {{ formatDate(form.dueDate) }}</p>
                </VCol>
                <VCol
                  v-if="form.status === 'Closed'"
                  cols="12"
                  md="4"
                >
                  <p><strong>Closed On:</strong> {{ formatDate(updatedAt) }}</p>
                </VCol>
                <VCol
                  cols="12"
                  md="4"
                >
                  <p>
                    <strong>Status:</strong>
                    <VChip
                      :color="resolveUserStatusVariant(form.status)"
                      class="text-capitalize"
                      size="small"
                    >
                      {{ form.status }}
                    </VChip>
                  </p>
                </VCol>
                <VCol
                  cols="12"
                  md="12"
                  class="d-flex flex-column"
                >
                  <p><strong>Description:</strong></p>
                  <p>{{ form.description }}</p>
                </VCol>
              </VRow>
            </div>
          </VCardText>
          <VCardActions>
            <VBtn
              color="primary"
              @click="showViewTaskModal = false"
            >
              Close
            </VBtn>
          </VCardActions>
        </VCard>
      </VDialog>

      <VDataTableServer
        v-model:items-per-page="itemsPerPage"
        v-model:page="page"
        :headers="headers"
        :items="tasks"
        :items-length="metaData.total"
        class="text-no-wrap"
        @update:options="updateOptions"
      >
        <template #item.status="{ item }">
          <VChip
            :color="resolveUserStatusVariant(item.status)"
            class="text-capitalize"
            size="small"
          >
            {{ item.status }}
          </VChip>
        </template>
        <template #item.priority="{ item }">
          <VChip
            :color="resolvePriorityVariant(item.priority)"
            class="text-capitalize"
            size="small"
          >
            {{ item.priority }}
          </VChip>
        </template>
        <template #item.created_at="{ item }">
          <span>
            {{ formatDate(item.created_at) }}
          </span>
        </template>
        <template #item.due_date="{ item }">
          <span>
            {{ formatDate(item.due_date) }}
          </span>
        </template>
        <!-- Action Column -->
        <template #item.actions="{ item }">
          <IconBtn>
            <VIcon icon="tabler-dots-vertical" />
            <VMenu activator="parent">
              <VList>
                <VListItem
                  prepend-icon="tabler-eye"
                  value="view"
                  @click="viewTask(item)"
                >
                  View
                </VListItem>
                <VListItem
                  v-if="item.status !== 'Closed'"
                  prepend-icon="tabler-pencil"
                  value="edit"
                  @click="editTask(item)"
                >
                  Edit
                </VListItem>
                <VListItem
                  v-if="item.status !== 'Closed'"
                  prepend-icon="tabler-check"
                  value="close"
                  @click="closeTask(item.id)"
                >
                  Close
                </VListItem>
                <VListItem
                  v-if="item.status !== 'Closed'"
                  prepend-icon="tabler-trash"
                  value="delete"
                  @click="deleteTask(item.id)"
                >
                  Delete
                </VListItem>
              </VList>
            </VMenu>
          </IconBtn>
        </template>

        <!-- Pagination -->
        <template #bottom>
          <VDivider />
          <div class="d-flex align-center justify-space-between flex-wrap gap-3 pa-5 pt-3">
            <p class="text-sm text-medium-emphasis mb-0">
              {{ paginationMeta({ page, itemsPerPage }, totalTasks) }}
            </p>
            <VPagination
              v-model="metaData.current_page"
              :length="metaData.total"
              :total-visible="metaData.per_page"
            />
          </div>
        </template>
      </VDataTableServer>
    </VCard>
  </section>
</template>
