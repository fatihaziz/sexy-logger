import { isString, replace } from 'lodash'

export const circularReplacer = () => {
	const seen = new WeakSet()
	return (key, value) => {
		if (typeof value === 'object' && value !== null) {
			if (seen.has(value)) {
				return
			}
			seen.add(value)
		}
		return value
	}
}

export const toString = (data: any, limit?: number) => {
	let jsonString
	if (isString(data)) {
		jsonString = data
	} else {
		if(data instanceof Error){
			if(data.toString)
				data = data.toString()
		}
		jsonString = JSON.stringify(data, circularReplacer())
		jsonString = replace(jsonString, /(?:\\(.))/g, '$1')
	}
	return jsonString ? jsonString.substr(0, limit) : jsonString
}
