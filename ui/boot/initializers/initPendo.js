/*
 * Copyright (C) 2025 - present Instructure, Inc.
 *
 * This file is part of Canvas.
 *
 * Canvas is free software: you can redistribute it and/or modify it under
 * the terms of the GNU Affero General Public License as published by the Free
 * Software Foundation, version 3 of the License.
 *
 * Canvas is distributed in the hope that it will be useful, but WITHOUT ANY
 * WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR
 * A PARTICULAR PURPOSE. See the GNU Affero General Public License for more
 * details.
 *
 * You should have received a copy of the GNU Affero General Public License along
 * with this program. If not, see <http://www.gnu.org/licenses/>.
 */

import ready from '@instructure/ready'

export function up() {
  return new Promise((resolve, reject) => {
    ready(() => {
      try {
        // Check if Pendo is loaded and user is authenticated
        if (typeof window.pendo === 'undefined') {
          console.warn('Pendo is not loaded')
          return resolve()
        }

        // Check if user is logged in
        if (!ENV.current_user || !ENV.current_user.id) {
          // Initialize with anonymous visitor
          window.pendo.initialize({
            visitor: {
              id: 'ANONYMOUS_VISITOR_ID',
            },
          })
          return resolve()
        }

        // Build visitor data from ENV.current_user
        const visitorData = {
          id: String(ENV.current_user.id),
        }

        // Add optional standard fields if available
        if (ENV.current_user.primary_email) {
          visitorData.email = ENV.current_user.primary_email
        } else if (ENV.current_user.email) {
          visitorData.email = ENV.current_user.email
        }

        if (ENV.current_user.display_name) {
          visitorData.full_name = ENV.current_user.display_name
        } else if (ENV.current_user.short_name) {
          visitorData.full_name = ENV.current_user.short_name
        }

        // Add important metadata fields for segmentation
        if (ENV.current_user_is_admin !== undefined) {
          visitorData.is_admin = ENV.current_user_is_admin
        }

        if (ENV.current_user_has_teacher_enrollment !== undefined) {
          visitorData.has_teacher_enrollment = ENV.current_user_has_teacher_enrollment
        }

        if (ENV.current_user.avatar_image_url) {
          visitorData.avatar_url = ENV.current_user.avatar_image_url
        }

        // Build account data from ENV
        const accountData = {}

        if (ENV.ACCOUNT_ID) {
          accountData.id = String(ENV.ACCOUNT_ID)
        }

        if (ENV.DOMAIN_ROOT_ACCOUNT_ID) {
          accountData.root_account_id = String(ENV.DOMAIN_ROOT_ACCOUNT_ID)
        }

        // Initialize Pendo with visitor and account data
        const pendoOptions = {
          visitor: visitorData,
        }

        // Only include account data if we have an account ID
        if (accountData.id) {
          pendoOptions.account = accountData
        }

        window.pendo.identify(pendoOptions)

        resolve()
      } catch (e) {
        console.error('Failed to initialize Pendo', e)
        reject(e)
      }
    })
  })
}
