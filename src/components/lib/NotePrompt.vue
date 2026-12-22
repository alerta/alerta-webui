<template>
  <v-dialog
    v-model="show"
    max-width="500px"
    lazy
    @input="open => open || cancel()"
  >
    <v-form
      ref="form"
      lazy-validation
      @submit.prevent="confirm"
    >
      <v-card class="note-prompt">
        <v-card-title class="title">
          {{ action | splitCaps }}: {{ $t('AddNote') }}
        </v-card-title>
        <v-card-text>
          <v-text-field
            v-model.trim="text"
            :counter="maxNoteLength"
            :maxlength="maxNoteLength"
            :rules="rules"
            :label="$t('AddNote')"
            prepend-icon="edit"
            autofocus
            required
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            flat
            @click="cancel"
          >
            {{ $t('Cancel') }}
          </v-btn>
          <v-btn
            color="primary"
            type="submit"
          >
            {{ $t('OK') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-form>
  </v-dialog>
</template>

<script>
import i18n from '@/plugins/i18n'

export default {
  data: () => ({
    show: false,
    action: '',
    text: '',
    resolve: null,
    maxNoteLength: 200
  }),
  computed: {
    rules() {
      return [
        v => !!v || i18n.t('TextIsRequired'),
        v => (v && v.length <= this.maxNoteLength) || `${i18n.t('TextMustBeLessThan')} ${this.maxNoteLength} ${i18n.t('characters')}`
      ]
    }
  },
  methods: {
    // Resolves to the text to send with the action, or null if the user cancels.
    noteFor(action, text) {
      const required = (this.$config.require_note_for_actions || []).includes(action)
      return text || !required ? Promise.resolve(text) : this.ask(action)
    },
    ask(action) {
      this.finish(null)
      this.action = action
      this.text = ''
      this.show = true
      this.$nextTick(() => this.$refs.form && this.$refs.form.resetValidation())
      return new Promise(resolve => (this.resolve = resolve))
    },
    confirm() {
      if (this.$refs.form.validate()) {
        this.finish(this.text)
      }
    },
    cancel() {
      this.finish(null)
    },
    finish(text) {
      this.show = false
      const resolve = this.resolve
      this.resolve = null
      resolve && resolve(text)
    }
  }
}
</script>
