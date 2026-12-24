import { useState } from 'react'

export const useNow = () => useState(() => new Date())[0]
