import { isBoolean, isInteger, isEmpty as lodashIsEmpty } from 'lodash'

export const isEmpty = (val) => {
	const isEmpty = lodashIsEmpty(val)
	const isTruthy = isBoolean(val) || isInteger(val) ? val == false : true
	const isReallyEmpty = isEmpty && isTruthy
	return isReallyEmpty
}
