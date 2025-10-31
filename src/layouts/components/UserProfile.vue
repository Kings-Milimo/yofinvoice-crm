<script lang="ts" setup>
import { PerfectScrollbar } from 'vue3-perfect-scrollbar'

const router = useRouter()
const ability = useAbility()

// TODO: Get type from backend
const userData = useCookie<any>('userData')

const logout = async () => {
  // Remove "accessToken" from cookie
  useCookie('accessToken').value = null

  // Remove "userData" from cookie
  userData.value = null

  // Redirect to login page
  await router.push('/login')

  // ℹ️ We had to remove abilities in then block because if we don't nav menu items mutation is visible while redirecting user to login page
  // Remove "userAbilities" from cookie
  useCookie('userAbilityRules').value = null

  // Reset ability to initial ability
  ability.update([])
}

const userProfileList = [
  {
    type: 'navItem',
    icon: 'tabler-settings',
    title: 'Settings',
    to: { name: 'settings-tab', params: { tab: 'account' } },
  },
  { type: 'navItem', icon: 'tabler-logout', title: 'Logout', onClick: logout },
]
</script>

<template>
  <VAvatar
    v-if="userData"
    :color="!(userData && userData.avatar) ? 'primary' : undefined"
    :variant="!(userData && userData.avatar) ? 'tonal' : undefined"
    class="cursor-pointer"
  >
    <VImg
      v-if="userData && userData.avatar"
      :src="userData.avatar"
    />
    <VIcon
      v-else
      icon="tabler-user"
    />

    <!-- SECTION Menu -->
    <VMenu
      activator="parent"
      location="bottom end"
      offset="14px"
      width="230"
    >
      <VList>
        <VListItem>
          <template #prepend>
            <VListItemAction start>
              <VAvatar
                :color="!(userData && userData.avatar) ? 'primary' : undefined"
                :variant="!(userData && userData.avatar) ? 'tonal' : undefined"
              >
                <VImg
                  v-if="userData && userData.avatar"
                  :src="userData.avatar"
                />
                <VIcon
                  v-else
                  icon="tabler-user"
                />
              </VAvatar>
            </VListItemAction>
          </template>

          <VListItemTitle class="font-weight-medium">
            {{ userData.name }}
          </VListItemTitle>
        </VListItem>

        <PerfectScrollbar :options="{ wheelPropagation: false }">
          <template
            v-for="item in userProfileList"
            :key="item.title"
          >
            <VListItem
              v-if="item.type === 'navItem'"
              :to="item.to"
              @click="item.onClick && item.onClick()"
            >
              <template #prepend>
                <VIcon
                  :icon="item.icon"
                  class="me-2"
                  size="22"
                />
              </template>

              <VListItemTitle>{{ item.title }}</VListItemTitle>
            </VListItem>

            <VDivider
              v-else
              class="my-2"
            />
          </template>
        </PerfectScrollbar>
      </VList>
    </VMenu>
  <!-- !SECTION -->
  </VAvatar>
</template>
